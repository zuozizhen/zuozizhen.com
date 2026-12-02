export const SITE_URL = "https://zuozizhen.com";
export const SITE_NAME = "左子祯";
export const DEFAULT_DESCRIPTION = "左子祯的个人网站：做工具，写东西，让生活与思考更有秩序。";

export function toAbsoluteUrl(pathOrUrl?: string | null): string {
  if (!pathOrUrl) return SITE_URL;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function buildPageHead({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  publishedAt,
  locale = "zh_CN",
  noIndex = false,
  jsonLd,
}: {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedAt?: string | null;
  locale?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  const canonicalUrl = toAbsoluteUrl(path);
  const ogImage = image ? toAbsoluteUrl(image) : undefined;

  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:url", content: canonicalUrl },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: locale },
    { name: "twitter:card", content: ogImage ? "summary_large_image" : "summary" },
    { name: "twitter:site", content: "@zuozizhen" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];

  if (noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  if (ogImage) {
    meta.push({ property: "og:image", content: ogImage });
    meta.push({ name: "twitter:image", content: ogImage });
  }

  if (type === "article" && publishedAt) {
    meta.push({ property: "article:published_time", content: publishedAt });
    meta.push({ property: "article:author", content: SITE_NAME });
  }

  const scripts = jsonLd
    ? [
        {
          type: "application/ld+json",
          children: JSON.stringify(jsonLd),
        },
      ]
    : undefined;

  return {
    meta,
    links: [{ rel: "canonical", href: canonicalUrl }],
    ...(scripts ? { scripts } : {}),
  };
}

export function buildHomeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      inLanguage: "zh-CN",
    },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
      sameAs: [
        "https://twitter.com/zuozizhen",
        "https://github.com/zuozizhen",
        "https://zuozizhen.substack.com",
      ],
    },
  ];
}

export function buildArticleJsonLd({
  title,
  description,
  path,
  image,
  publishedAt,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  publishedAt?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url: toAbsoluteUrl(path),
    ...(image ? { image: [toAbsoluteUrl(image)] } : {}),
    ...(publishedAt ? { datePublished: publishedAt } : {}),
    inLanguage: "zh-CN",
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
