import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import matter from "gray-matter";
import hljs from "highlight.js";
import { marked } from "marked";

const root = process.cwd();
const outputDir = path.join(root, "src", "data");
const detailOutputFile = path.join(outputDir, "content.json");
const listOutputFile = path.join(outputDir, "content-list.json");

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderMarkdown(markdown) {
  let imageIndex = 0;
  const renderer = new marked.Renderer();

  renderer.code = function ({ text, lang }) {
    const normalizedLang = (lang || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
    const validLang = normalizedLang && hljs.getLanguage(normalizedLang) ? normalizedLang : "";
    const highlighted = validLang
      ? hljs.highlight(text, { language: validLang }).value
      : escapeHtml(text);
    const langAttr = validLang ? ` data-lang="${escapeHtml(validLang)}"` : "";
    const langClass = validLang ? ` language-${escapeHtml(validLang)}` : "";
    return `<pre${langAttr}><code class="hljs${langClass}">${highlighted}</code></pre>\n`;
  };

  renderer.image = function ({ href, title, text }) {
    const idx = imageIndex++;
    const safeHref = escapeHtml(href || "");
    const safeAlt = escapeHtml(text || "");
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
    const loadingAttr = idx < 2 ? ' loading="eager"' : ' loading="lazy"';
    const priorityAttr = idx === 0 ? ' fetchpriority="high"' : "";
    return `<img src="${safeHref}" alt="${safeAlt}"${titleAttr}${loadingAttr}${priorityAttr} decoding="async" />`;
  };

  return marked.parse(markdown, {
    gfm: true,
    breaks: true,
    renderer,
  });
}

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateCN(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}年${month}月${day}日`;
}

function readEntries(type) {
  const dir = path.join(root, "content", type);
  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  return files.map((fileName) => {
    const slug = fileName.slice(0, -3);
    const fullPath = path.join(dir, fileName);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(raw);

    const publishedAtDate = parseDate(data.published_at);
    const plainLen = content.replace(/\s+/g, "").length;
    const readMinutes = Math.max(1, Math.round(plainLen / 420));

    return {
      slug,
      title: String(data.title || ""),
      snippet: String(data.snippet || ""),
      image: String(data.image || ""),
      duty: String(data.duty || ""),
      source: String(data.source || ""),
      draft: Boolean(data.draft),
      publishedAt: publishedAtDate ? publishedAtDate.toISOString() : null,
      formattedDate: publishedAtDate ? formatDateCN(publishedAtDate) : "",
      year: publishedAtDate ? publishedAtDate.getUTCFullYear() : null,
      readMinutes,
      content,
      renderedContent: renderMarkdown(content),
    };
  });
}

function sortByPublishedAtDesc(entries) {
  return [...entries].sort((a, b) => {
    const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : -Infinity;
    const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : -Infinity;
    return tb - ta;
  });
}

const blogs = sortByPublishedAtDesc(readEntries("blog"));
const projects = sortByPublishedAtDesc(readEntries("project"));
const contentHash = createHash("sha256").update(JSON.stringify({ blogs, projects })).digest("hex");

function toListEntry(entry) {
  return {
    slug: entry.slug,
    title: entry.title,
    snippet: entry.snippet,
    image: entry.image,
    duty: entry.duty,
    draft: entry.draft,
    publishedAt: entry.publishedAt,
    formattedDate: entry.formattedDate,
    year: entry.year,
  };
}

const detailPayload = {
  contentHash,
  blogs,
  projects,
};

const listPayload = {
  contentHash,
  blogs: blogs.map(toListEntry),
  projects: projects.map(toListEntry),
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(detailOutputFile, JSON.stringify(detailPayload, null, 2));
fs.writeFileSync(listOutputFile, JSON.stringify(listPayload, null, 2));
console.log(`Generated ${detailOutputFile}`);
console.log(`Generated ${listOutputFile}`);
