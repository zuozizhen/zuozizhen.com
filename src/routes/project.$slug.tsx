import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage, MinimalProse } from "@/components/minimal/MinimalShell";
import { fetchProjectDetail } from "@/lib/content-fns";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/project/$slug")({
  staleTime: 5 * 60 * 1000,
  loader: async ({ params }) => {
    const data = await fetchProjectDetail({ data: params.slug });
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return buildPageHead({ title: "项目 | 左子祯", path: "/project" });
    }
    const { project } = loaderData;
    return buildPageHead({
      title: `${project.title} | 左子祯`,
      description: project.snippet || `${project.title} — 左子祯项目作品`,
      path: `/project/${project.slug}`,
      image: project.image || undefined,
      publishedAt: project.publishedAt,
    });
  },
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { project, prevProject, nextProject } = Route.useLoaderData();
  const metaLine = [project.year, project.duty].filter(Boolean).join(" · ");

  return (
    <MinimalPage backTo="/project" backLabel="项目" showProgress>
      <article className="animate-minimal-enter">
        <header className="mb-10">
          <h1 className="text-[21px] font-medium leading-snug tracking-[-0.02em] text-[var(--m-fg)]">
            {project.title}
          </h1>
          {metaLine ? <p className="mt-2 text-[12.5px] text-[var(--m-fg-3)]">{metaLine}</p> : null}
        </header>

        <MinimalProse html={project.renderedContent} />

        {(prevProject || nextProject) && (
          <nav className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--m-border)] pt-6 text-[13px] text-[var(--m-fg-3)]">
            {prevProject ? (
              <Link
                to="/project/$slug"
                params={{ slug: prevProject.slug }}
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--m-fg)]"
              >
                <HairlineArrow
                  direction="left"
                  className="shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5"
                />
                <span>{prevProject.title}</span>
              </Link>
            ) : (
              <span />
            )}

            {nextProject ? (
              <Link
                to="/project/$slug"
                params={{ slug: nextProject.slug }}
                className="group inline-flex items-center gap-1.5 transition-colors hover:text-[var(--m-fg)]"
              >
                <span>{nextProject.title}</span>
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
