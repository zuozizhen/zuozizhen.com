import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage, MinimalProse } from "@/components/minimal/MinimalShell";
import { getProjectBySlug } from "@/lib/content";
import { getRecentProjectList } from "@/lib/content-list";

export const Route = createFileRoute("/project/$slug")({
  loader: ({ params }) => {
    const project = getProjectBySlug(params.slug);
    if (!project) throw notFound();

    const list = getRecentProjectList();
    const idx = list.findIndex((p) => p.slug === params.slug);
    const prevProject = idx > 0 ? list[idx - 1] : null;
    const nextProject = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    return { project, prevProject, nextProject };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.project.title} | 左子祯` : "作品 | 左子祯" }],
  }),
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { project, prevProject, nextProject } = Route.useLoaderData();
  const metaLine = [project.year, project.duty].filter(Boolean).join(" · ");

  return (
    <MinimalPage backTo="/project" backLabel="作品" maxWidth="max-w-[680px]" showProgress>
      <article className="animate-minimal-enter">
        <header className="mb-10">
          <h1 className="text-[21px] font-medium leading-snug tracking-[-0.02em] text-[var(--m-fg)]">
            {project.title}
          </h1>
          {metaLine ? <p className="mt-2 text-[12.5px] text-[var(--m-fg-3)]">{metaLine}</p> : null}
        </header>

        <MinimalProse
          html={project.renderedContent}
          coverSrc={
            project.image
              ? project.image.startsWith("/")
                ? `/covers/${project.slug}.webp`
                : project.image
              : undefined
          }
          coverAlt={project.title}
          coverAspectClass="aspect-[148/83] w-full object-cover"
        />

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
