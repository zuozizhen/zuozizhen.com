import { Link, createFileRoute } from "@tanstack/react-router";
import { INDIE_PROJECTS } from "@/components/dispenser/data";
import { MinimalPage, MinimalSlotMeta, MinimalSpringList } from "@/components/minimal/MinimalShell";
import { getRecentProjectList } from "@/lib/content-list";

export const Route = createFileRoute("/project/")({
  head: () => ({
    meta: [
      { title: "作品 | 左子祯" },
      { name: "description", content: "左子祯参与构建的作品与独立项目" },
    ],
  }),
  component: ProjectListPage,
});

function ProjectListPage() {
  const projects = getRecentProjectList();

  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter mb-8 flex items-baseline justify-between">
        <h1 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">作品</h1>
        <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">
          {projects.length + INDIE_PROJECTS.length}
        </span>
      </div>

      <MinimalSpringList className="animate-minimal-enter" delay={40}>
        {projects.map((project) => (
          <Link
            key={project.slug}
            to="/project/$slug"
            params={{ slug: project.slug }}
            data-spring-item
            className="group relative z-10 flex items-center justify-between gap-6 px-3 py-[11px]"
          >
            <span className="truncate text-[14.5px] text-[var(--m-fg)]">{project.title}</span>
            <MinimalSlotMeta text={project.year ? String(project.year) : undefined} />
          </Link>
        ))}
      </MinimalSpringList>

      <section className="animate-minimal-enter mt-14" style={{ animationDelay: "80ms" }}>
        <h2 className="mb-3 text-[12px] tracking-[0.02em] text-[var(--m-fg-3)]">独立项目</h2>
        <MinimalSpringList>
          {INDIE_PROJECTS.map((item) => (
            <a
              key={item.title}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              data-spring-item
              className="group relative z-10 flex items-center justify-between gap-6 px-3 py-[11px]"
            >
              <span className="truncate text-[14.5px] text-[var(--m-fg)]">{item.title}</span>
              <MinimalSlotMeta text={item.year} external />
            </a>
          ))}
        </MinimalSpringList>
      </section>
    </MinimalPage>
  );
}
