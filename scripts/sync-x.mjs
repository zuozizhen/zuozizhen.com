#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();

function parseArgs(argv) {
  let url = "";
  let slug = "";
  let fromJson = "";
  let skipBuild = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--slug" && argv[i + 1]) {
      slug = argv[++i];
    } else if (arg === "--from-json" && argv[i + 1]) {
      fromJson = argv[++i];
    } else if (arg === "--no-build") {
      skipBuild = true;
    } else if (!arg.startsWith("-") && !url) {
      url = arg;
    }
  }
  return { url, slug, fromJson, skipBuild };
}

function parseStatusUrl(input) {
  const match = input.match(/(?:x\.com|twitter\.com)\/([^/]+)\/status\/(\d+)/i);
  if (!match) {
    throw new Error(`无法解析 X 链接: ${input}`);
  }
  return {
    username: match[1],
    id: match[2],
    canonicalUrl: `https://x.com/${match[1]}/status/${match[2]}`,
  };
}

function normalizeEntityMap(entityMap) {
  const map = new Map();
  if (Array.isArray(entityMap)) {
    for (const entry of entityMap) {
      if (entry && entry.key !== undefined) {
        map.set(String(entry.key), entry.value);
      }
    }
  } else if (entityMap && typeof entityMap === "object") {
    for (const [key, value] of Object.entries(entityMap)) {
      if (value && typeof value === "object" && "key" in value && "value" in value) {
        map.set(String(value.key), value.value);
      } else {
        map.set(String(key), value);
      }
    }
  }
  return map;
}

function formatDateYYYYMMDD(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  // Convert to Asia/Shanghai date so Chinese publication date matches author's timezone
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${day}`;
}

function slugify(title, fallbackId) {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return ascii.length >= 3 ? ascii : `x-${fallbackId}`;
}

function extFromUrl(url) {
  try {
    const pathname = new URL(url).pathname;
    const ext = path.extname(pathname).toLowerCase();
    if ([".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) {
      return ext === ".jpeg" ? ".jpg" : ext;
    }
  } catch {
    // ignore URL parse error
  }
  return ".jpg";
}

async function downloadImage(url, destFile) {
  const res = await fetch(url, {
    headers: { "User-Agent": "zuozizhen-blog-sync/1.0" },
  });
  if (!res.ok) {
    throw new Error(`下载图片失败 (${res.status}): ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.writeFileSync(destFile, buf);
}

function applyInlineFormatting(
  text,
  inlineStyleRanges = [],
  entityRanges = [],
  entityMap = new Map(),
  skipBold = false,
) {
  if (!text) return "";

  const len = text.length;
  const events = new Set([0, len]);

  const validStyles = inlineStyleRanges
    .filter((r) => !(skipBold && r.style === "Bold"))
    .map((r) => ({
      start: Math.max(0, Math.min(len, r.offset)),
      end: Math.max(0, Math.min(len, r.offset + r.length)),
      style: r.style,
    }))
    .filter((r) => r.end > r.start);

  const validLinks = entityRanges
    .map((r) => {
      const entity = entityMap.get(String(r.key));
      const url = entity?.data?.url || entity?.data?.href;
      if (entity?.type !== "LINK" || !url) return null;
      return {
        start: Math.max(0, Math.min(len, r.offset)),
        end: Math.max(0, Math.min(len, r.offset + r.length)),
        url,
      };
    })
    .filter((r) => r && r.end > r.start);

  for (const r of validStyles) {
    events.add(r.start);
    events.add(r.end);
  }
  for (const r of validLinks) {
    events.add(r.start);
    events.add(r.end);
  }

  const points = Array.from(events).sort((a, b) => a - b);
  let result = "";

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const slice = text.slice(start, end);
    if (!slice) continue;

    const activeStyles = new Set(
      validStyles.filter((r) => r.start <= start && r.end >= end).map((r) => r.style),
    );
    const activeLink = validLinks.find((r) => r.start <= start && r.end >= end);

    const lead = slice.match(/^\s*/)?.[0] ?? "";
    const trail = slice.match(/\s*$/)?.[0] ?? "";
    const core = slice.slice(lead.length, slice.length - trail.length);

    if (!core) {
      result += slice;
      continue;
    }

    let formatted = core;
    if (activeStyles.has("Code")) {
      formatted = `\`${formatted}\``;
    } else {
      if (activeStyles.has("Bold") && activeStyles.has("Italic")) {
        formatted = `***${formatted}***`;
      } else if (activeStyles.has("Bold")) {
        formatted = `**${formatted}**`;
      } else if (activeStyles.has("Italic")) {
        formatted = `*${formatted}*`;
      }
      if (activeStyles.has("Strikethrough")) {
        formatted = `~~${formatted}~~`;
      }
    }

    if (activeLink) {
      formatted = `[${formatted}](${activeLink.url})`;
    }

    result += `${lead}${formatted}${trail}`;
  }

  // Merge immediately adjacent identical emphasis markers and strip quote-only bold artifacts
  return result
    .replaceAll("****", "")
    .replaceAll("~~~~", "")
    .replace(/\*\*([“”「」『』])\*\*/g, "$1");
}

async function convertArticleToMarkdown(article, slug) {
  const content = article.content || {};
  const blocks = Array.isArray(content.blocks) ? content.blocks : [];
  const entityMap = normalizeEntityMap(content.entityMap);
  const mediaById = new Map();

  for (const m of article.media_entities || []) {
    const id = m.media_id || m.id;
    const imgUrl = m.media_info?.original_img_url || m.url;
    if (id && imgUrl) mediaById.set(String(id), imgUrl);
  }

  const lines = [];
  let orderedCounter = 0;
  let imageCounter = 0;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const type = block.type || "unstyled";
    const prevType = i > 0 ? blocks[i - 1].type : null;

    if (type !== "ordered-list-item") {
      orderedCounter = 0;
    }

    if (type === "atomic") {
      const entityKey = block.entityRanges?.[0]?.key;
      const entity = entityKey !== undefined ? entityMap.get(String(entityKey)) : null;
      if (!entity) continue;

      if (entity.type === "DIVIDER") {
        lines.push("---", "");
      } else if (entity.type === "MARKDOWN" && entity.data?.markdown) {
        lines.push(entity.data.markdown.trim(), "");
      } else if (entity.type === "MEDIA" || entity.type === "IMAGE") {
        const mediaId = entity.data?.mediaItems?.[0]?.mediaId || entity.data?.mediaId;
        const imgUrl =
          (mediaId ? mediaById.get(String(mediaId)) : null) || entity.data?.url || entity.data?.src;
        if (imgUrl) {
          imageCounter += 1;
          const ext = extFromUrl(imgUrl);
          const fileName = `img-${String(imageCounter).padStart(2, "0")}${ext}`;
          const dest = path.join(root, "public", "blog", slug, fileName);
          await downloadImage(imgUrl, dest);
          const caption = (entity.data?.caption || "").trim();
          lines.push(`![${caption}](/blog/${slug}/${fileName})`, "");
        }
      } else if (entity.type === "TWEET" && entity.data?.tweetId) {
        lines.push(`> [查看引用推文 ↗](https://x.com/i/status/${entity.data.tweetId})`, "");
      }
      continue;
    }

    const isHeading = type === "header-one" || type === "header-two" || type === "header-three";
    const formatted = applyInlineFormatting(
      block.text || "",
      block.inlineStyleRanges,
      block.entityRanges,
      entityMap,
      isHeading,
    ).trim();

    if (!formatted) continue;

    if (type === "header-one") {
      if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
      lines.push(`# ${formatted}`, "");
    } else if (type === "header-two") {
      if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
      lines.push(`## ${formatted}`, "");
    } else if (type === "header-three") {
      if (lines.length > 0 && lines[lines.length - 1] !== "") lines.push("");
      lines.push(`### ${formatted}`, "");
    } else if (type === "blockquote") {
      lines.push(`> ${formatted}`, "");
    } else if (type === "unordered-list-item") {
      if (
        prevType !== "unordered-list-item" &&
        lines.length > 0 &&
        lines[lines.length - 1] !== ""
      ) {
        lines.push("");
      }
      lines.push(`- ${formatted}`);
      const nextType = blocks[i + 1]?.type;
      if (nextType !== "unordered-list-item") lines.push("");
    } else if (type === "ordered-list-item") {
      if (prevType !== "ordered-list-item" && lines.length > 0 && lines[lines.length - 1] !== "") {
        lines.push("");
      }
      orderedCounter += 1;
      lines.push(`${orderedCounter}. ${formatted}`);
      const nextType = blocks[i + 1]?.type;
      if (nextType !== "ordered-list-item") lines.push("");
    } else if (type === "code-block") {
      lines.push("```", block.text || "", "```", "");
    } else {
      lines.push(formatted, "");
    }
  }

  return `${lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()}\n`;
}

function yamlString(value) {
  return JSON.stringify(
    String(value ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

async function main() {
  const { url, slug: customSlug, fromJson, skipBuild } = parseArgs(process.argv.slice(2));
  if (!url) {
    console.error(
      "用法: npm run sync:x -- <X文章链接> [--slug custom-slug] [--from-json file.json] [--no-build]",
    );
    process.exit(1);
  }

  const { username, id, canonicalUrl } = parseStatusUrl(url);
  let payload;
  if (fromJson) {
    payload = JSON.parse(fs.readFileSync(fromJson, "utf8"));
  } else {
    const apiUrl = `https://api.fxtwitter.com/${username}/status/${id}`;
    console.log(`Fetching ${apiUrl} ...`);

    const res = await fetch(apiUrl, {
      headers: { "User-Agent": "zuozizhen-blog-sync/1.0" },
    });
    if (!res.ok) {
      throw new Error(`FxTwitter API 请求失败 (${res.status})`);
    }
    payload = await res.json();
  }
  const tweet = payload.tweet;
  if (!tweet) {
    throw new Error("未获取到推文内容");
  }

  const article = tweet.article;
  const title = (article?.title || tweet.text?.split("\n")[0] || `X Post ${id}`).trim();
  const slug = customSlug || slugify(title, id);
  const publishedAt = formatDateYYYYMMDD(article?.created_at || tweet.created_at);

  let snippet = (article?.preview_text || tweet.text || "").replace(/\s+/g, " ").trim();
  if (snippet.length > 140) {
    snippet = `${snippet.slice(0, 137)}...`;
  }

  let coverLocalPath = "";
  const coverUrl = article?.cover_media?.media_info?.original_img_url;
  if (coverUrl) {
    const ext = extFromUrl(coverUrl);
    const coverFile = path.join(root, "public", "blog", slug, `cover${ext}`);
    await downloadImage(coverUrl, coverFile);
    coverLocalPath = `/blog/${slug}/cover${ext}`;
    console.log(`Saved cover -> ${coverLocalPath}`);
  }

  let bodyMarkdown = "";
  if (article?.content?.blocks) {
    bodyMarkdown = await convertArticleToMarkdown(article, slug);
  } else {
    bodyMarkdown = `${(tweet.text || "").trim()}\n`;
  }

  const frontmatterLines = [
    "---",
    "draft: false",
    `title: ${yamlString(title)}`,
    `snippet: ${yamlString(snippet)}`,
    ...(coverLocalPath ? [`image: ${yamlString(coverLocalPath)}`] : []),
    `published_at: ${yamlString(publishedAt)}`,
    `source: ${yamlString(canonicalUrl)}`,
    "---",
  ];

  const mdPath = path.join(root, "content", "blog", `${slug}.md`);
  fs.writeFileSync(mdPath, `${frontmatterLines.join("\n")}\n\n${bodyMarkdown}`, "utf8");
  console.log(`Wrote ${mdPath}`);

  if (!skipBuild) {
    execFileSync(process.execPath, [path.join(root, "scripts", "build-content.mjs")], {
      stdio: "inherit",
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
