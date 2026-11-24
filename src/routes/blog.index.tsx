import { Link, createFileRoute } from "@tanstack/react-router";
import { MinimalPage, MinimalSlotMeta, MinimalSpringList } from "@/components/minimal/MinimalShell";
import { getRecentBlogList } from "@/lib/content-list";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [{ title: "文章 | 左子祯" }, { name: "description", content: "左子祯的文章与随笔" }],
  }),
  component: BlogListPage,
});

function BlogListPage() {
  const blogs = getRecentBlogList();

  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter mb-8 flex items-baseline justify-between">
        <h1 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">文章</h1>
        <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">{blogs.length}</span>
      </div>

      <MinimalSpringList className="animate-minimal-enter" delay={40}>
        {blogs.map((blog) => (
          <Link
            key={blog.slug}
            to="/blog/$slug"
            params={{ slug: blog.slug }}
            data-spring-item
            className="group relative z-10 flex items-center justify-between gap-6 px-3 py-[11px]"
          >
            <span className="truncate text-[14.5px] text-[var(--m-fg)]">{blog.title}</span>
            <MinimalSlotMeta text={blog.formattedDate} />
          </Link>
        ))}
      </MinimalSpringList>
    </MinimalPage>
  );
}
