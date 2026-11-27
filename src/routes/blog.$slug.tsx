import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage, MinimalProse } from "@/components/minimal/MinimalShell";
import { fetchBlogDetail } from "@/lib/content-fns";
import { buildArticleJsonLd, buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  staleTime: 5 * 60 * 1000,
  loader: async ({ params }) => {
    const data = await fetchBlogDetail({ data: params.slug });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return buildPageHead({ title: "文章 | 左子祯", path: "/blog" });
    }
    const { blog } = loaderData;
    const description = blog.snippet || blog.title;
    const path = `/blog/${blog.slug}`;
    return buildPageHead({
      title: `${blog.title} | 左子祯`,
      description,
      path,
      image: blog.image || undefined,
      type: "article",
      publishedAt: blog.publishedAt,
      jsonLd: buildArticleJsonLd({
        title: blog.title,
        description,
        path,
        image: blog.image || undefined,
        publishedAt: blog.publishedAt,
      }),
    });
  },
  component: BlogDetailPage,
});

function BlogDetailPage() {
  const { blog, readMinutes, prevBlog, nextBlog } = Route.useLoaderData();

  return (
    <MinimalPage backTo="/blog" backLabel="文章" showProgress>
      <article className="animate-minimal-enter">
        <header className="mb-10">
          <h1 className="text-[21px] font-medium leading-snug tracking-[-0.02em] text-[var(--m-fg)]">
            {blog.title}
          </h1>
          <p className="font-mono-tech mt-2 flex flex-wrap items-center gap-x-2 text-[12px] text-[var(--m-fg-3)]">
            <span>
              {blog.formattedDate} · {readMinutes} min
            </span>
            {blog.source ? (
              <>
                <span aria-hidden="true">·</span>
                <a
                  href={blog.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 transition-colors hover:text-[var(--m-fg)]"
                >
                  <span>原载于 X</span>
                  <HairlineArrow direction="up-right" />
                </a>
              </>
            ) : null}
          </p>
        </header>

        <MinimalProse
          html={blog.renderedContent}
          coverSrc={blog.image || undefined}
          coverAlt={blog.title}
        />

        {(prevBlog || nextBlog) && (
          <nav className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--m-border)] pt-6 text-[13px] text-[var(--m-fg-3)]">
            {prevBlog ? (
              <Link
                to="/blog/$slug"
                params={{ slug: prevBlog.slug }}
                className="group inline-flex max-w-[260px] items-center gap-1.5 transition-colors hover:text-[var(--m-fg)]"
              >
                <HairlineArrow
                  direction="left"
                  className="shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
                />
                <span className="truncate">{prevBlog.title}</span>
              </Link>
            ) : (
              <span />
            )}

            {nextBlog ? (
              <Link
                to="/blog/$slug"
                params={{ slug: nextBlog.slug }}
                className="group inline-flex max-w-[260px] items-center gap-1.5 transition-colors hover:text-[var(--m-fg)]"
              >
                <span className="truncate">{nextBlog.title}</span>
                <HairlineArrow
                  direction="right"
                  className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            ) : null}
          </nav>
        )}
      </article>
    </MinimalPage>
  );
}
