import { createServerFn } from "@tanstack/react-start";
import { getBlogBySlug, getProjectBySlug } from "@/lib/content";
import { getRecentBlogList, getRecentProjectList } from "@/lib/content-list";

export const fetchBlogDetail = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const blog = getBlogBySlug(slug);
    if (!blog) return null;

    const plainLen = blog.content.replace(/\s+/g, "").length;
    const readMinutes = Math.max(1, Math.round(plainLen / 420));

    const list = getRecentBlogList();
    const idx = list.findIndex((b) => b.slug === slug);
    const prevBlog = idx > 0 ? { slug: list[idx - 1].slug, title: list[idx - 1].title } : null;
    const nextBlog =
      idx >= 0 && idx < list.length - 1
        ? { slug: list[idx + 1].slug, title: list[idx + 1].title }
        : null;

    return {
      blog: {
        slug: blog.slug,
        title: blog.title,
        snippet: blog.snippet,
        image: blog.image,
        source: blog.source || "",
        publishedAt: blog.publishedAt,
        formattedDate: blog.formattedDate,
        renderedContent: blog.renderedContent,
      },
      readMinutes,
      prevBlog,
      nextBlog,
    };
  });

export const fetchProjectDetail = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const project = getProjectBySlug(slug);
    if (!project) return null;

    const list = getRecentProjectList();
    const idx = list.findIndex((p) => p.slug === slug);
    const prevProject = idx > 0 ? { slug: list[idx - 1].slug, title: list[idx - 1].title } : null;
    const nextProject =
      idx >= 0 && idx < list.length - 1
        ? { slug: list[idx + 1].slug, title: list[idx + 1].title }
        : null;

    return {
      project: {
        slug: project.slug,
        title: project.title,
        snippet: project.snippet,
        image: project.image,
        publishedAt: project.publishedAt,
        year: project.year,
        duty: project.duty,
        renderedContent: project.renderedContent,
      },
      prevProject,
      nextProject,
    };
  });
