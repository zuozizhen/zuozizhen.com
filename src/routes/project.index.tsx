import { Link, createFileRoute } from "@tanstack/react-router";
import { MinimalPage, MinimalSlotMeta, MinimalSpringList } from "@/components/minimal/MinimalShell";
import { getRecentProjectList } from "@/lib/content-list";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/project/")({
  head: () =>
    buildPageHead({
      title: "项目 | 左子祯",
      description: "左子祯参与构建的过往产品设计与品牌项目作品集。",
      path: "/project",
    }),
  component: ProjectListPage,
});

function ProjectListPage() {
  const projects = getRecentProjectList();

  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter mb-8 flex items-baseline justify-between">
        <h1 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">项目</h1>
        <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">{projects.length}</span>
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
    </MinimalPage>
  );
}
