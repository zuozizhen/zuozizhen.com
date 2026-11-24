import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import { PerforationRule, SlipBand, SlipMetaHeader } from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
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
    meta: [
      {
        title: loaderData ? `${loaderData.project.title} | 左子祯` : "作品 | 左子祯",
      },
    ],
  }),
  component: ProjectDetailPage,
});

function ProjectDetailPage() {
  const { project, prevProject, nextProject } = Route.useLoaderData();
  const { serialFormatted } = useDispenser();

  const metaLine = [project.year, project.duty, project.snippet].filter(Boolean).join(" · ");

  return (
    <>
      <SlipBand isFirst>
        <SlipMetaHeader
          backTo="/project"
          backLabel="作品与项目"
          title={project.title}
          subtitle={metaLine}
          serialFormatted={serialFormatted}
        />

        {/* Optional Cover Banner if Available */}
        {project.image ? (
          <div className="mt-5 rounded-[12px] p-1.5 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.045),0_0_0_1px_rgba(0,0,0,0.065)]">
            <div className="w-full aspect-[148/83] relative overflow-hidden rounded-[8px] bg-[#161618]">
              <img
                src={project.image.startsWith("/") ? `/covers/${project.slug}.webp` : project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        ) : null}
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <div
          className="prose max-w-none slip-prose slip-prose--project"
          dangerouslySetInnerHTML={{ __html: project.renderedContent }}
        />
      </SlipBand>

      <PerforationRule />

      {/* Detachable Prev / Next Case Study Navigation Stub */}
      <SlipBand>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px]">
          <div className="flex flex-wrap items-center gap-4">
            {prevProject ? (
              <Link
                to="/project/$slug"
                params={{ slug: prevProject.slug }}
                onClick={() => playTactileSound("switch")}
                className="skeuo-key rounded-full px-3.5 py-1.5 text-[12px] text-[#1A1A18]"
              >
                ← 上一卷：{prevProject.title}
              </Link>
            ) : null}

            {nextProject ? (
              <Link
                to="/project/$slug"
                params={{ slug: nextProject.slug }}
                onClick={() => playTactileSound("switch")}
                className="skeuo-key rounded-full px-3.5 py-1.5 text-[12px] text-[#1A1A18]"
              >
                下一卷：{nextProject.title} →
              </Link>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              playTactileSound("soft");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-[12px] font-mono-tech text-[#8A8880] hover:text-[#1A1A18] self-start sm:self-auto cursor-pointer"
          >
            回到微印机顶部 ↑
          </button>
        </div>
      </SlipBand>
    </>
  );
}
