import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage, MinimalProse } from "@/components/minimal/MinimalShell";
import { getBlogBySlug } from "@/lib/content";
import { getRecentBlogList } from "@/lib/content-list";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const blog = getBlogBySlug(params.slug);
    if (!blog) throw notFound();

    const plainLen = blog.content.replace(/\s+/g, "").length;
    const readMinutes = Math.max(1, Math.round(plainLen / 420));

    const list = getRecentBlogList();
    const idx = list.findIndex((b) => b.slug === params.slug);
    const prevBlog = idx > 0 ? list[idx - 1] : null;
    const nextBlog = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    return { blog, readMinutes, prevBlog, nextBlog };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.blog.title} | 左子祯` : "文章 | 左子祯" }],
  }),
  component: BlogDetailPage,
});

function BlogDetailPage() {
  const { blog, readMinutes, prevBlog, nextBlog } = Route.useLoaderData();

  return (
    <MinimalPage backTo="/blog" backLabel="文章" maxWidth="max-w-[620px]" showProgress>
      <article className="animate-minimal-enter">
        <header className="mb-10">
          <h1 className="text-[21px] font-medium leading-snug tracking-[-0.02em] text-[var(--m-fg)]">
            {blog.title}
          </h1>
          <p className="font-mono-tech mt-2 text-[12px] text-[var(--m-fg-3)]">
            {blog.formattedDate} · {readMinutes} min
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
