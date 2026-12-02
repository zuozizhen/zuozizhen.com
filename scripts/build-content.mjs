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

const SITE_URL = "https://zuozizhen.com";
const publicDir = path.join(root, "public");

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function isPublishedEntry(entry) {
  return !entry.draft && Boolean(entry.publishedAt);
}

const publishedBlogs = blogs.filter(isPublishedEntry);
const publishedProjects = projects.filter(isPublishedEntry);
const latestBlogDate = publishedBlogs[0]?.publishedAt || new Date().toISOString();

const staticRoutes = [
  { loc: "/", lastmod: latestBlogDate, priority: "1.0" },
  { loc: "/blog", lastmod: latestBlogDate, priority: "0.9" },
  {
    loc: "/project",
    lastmod: publishedProjects[0]?.publishedAt || latestBlogDate,
    priority: "0.8",
  },
  { loc: "/resource", lastmod: latestBlogDate, priority: "0.8" },
  { loc: "/about", lastmod: latestBlogDate, priority: "0.7" },
  { loc: "/en", lastmod: latestBlogDate, priority: "0.7" },
  { loc: "/terms", lastmod: latestBlogDate, priority: "0.5" },
  { loc: "/wechat", lastmod: latestBlogDate, priority: "0.5" },
];

const sitemapUrls = [
  ...staticRoutes.map(
    (r) =>
      `  <url>\n    <loc>${SITE_URL}${r.loc}</loc>\n    <lastmod>${r.lastmod.slice(0, 10)}</lastmod>\n    <priority>${r.priority}</priority>\n  </url>`,
  ),
  ...publishedBlogs.map(
    (b) =>
      `  <url>\n    <loc>${SITE_URL}/blog/${escapeXml(b.slug)}</loc>\n    <lastmod>${b.publishedAt.slice(0, 10)}</lastmod>\n    <priority>0.8</priority>\n  </url>`,
  ),
  ...publishedProjects.map(
    (p) =>
      `  <url>\n    <loc>${SITE_URL}/project/${escapeXml(p.slug)}</loc>\n    <lastmod>${p.publishedAt.slice(0, 10)}</lastmod>\n    <priority>0.7</priority>\n  </url>`,
  ),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join("\n")}\n</urlset>\n`;
const sitemapFile = path.join(publicDir, "sitemap.xml");
fs.writeFileSync(sitemapFile, sitemapXml);
console.log(`Generated ${sitemapFile}`);

const rssItems = publishedBlogs
  .slice(0, 30)
  .map((b) => {
    const link = `${SITE_URL}/blog/${escapeXml(b.slug)}`;
    const pubDate = new Date(b.publishedAt).toUTCString();
    const desc = b.snippet || b.title;
    return [
      "    <item>",
      `      <title>${escapeXml(b.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <description>${escapeXml(desc)}</description>`,
      "    </item>",
    ].join("\n");
  })
  .join("\n");

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>左子祯</title>
    <link>${SITE_URL}</link>
    <description>做工具，写东西，让生活与思考更有秩序。</description>
    <language>zh-CN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${new Date(latestBlogDate).toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
const rssFile = path.join(publicDir, "rss.xml");
fs.writeFileSync(rssFile, rssXml);
console.log(`Generated ${rssFile}`);
