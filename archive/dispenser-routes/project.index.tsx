import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import { PROJECT_CATEGORY, getCleanCover } from "@/components/dispenser/data";
import { PerforationRule, SlipBand, SlipMetaHeader } from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
import { getRecentProjectList } from "@/lib/content-list";

export const Route = createFileRoute("/project/")({
  head: () => ({ meta: [{ title: "作品 | 左子祯" }] }),
  component: ProjectIndexPage,
});

type FilterTab = "all" | "product" | "brand";

function ProjectIndexPage() {
  const { serialFormatted } = useDispenser();
  const [filter, setFilter] = useState<FilterTab>("all");
  const projects = getRecentProjectList();

  const filtered = projects.filter((p) => {
    if (filter === "all") return true;
    return (PROJECT_CATEGORY[p.slug] ?? "product") === filter;
  });

  const filterTabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: `全部 (${projects.length})` },
    { id: "product", label: "产品与软件" },
    { id: "brand", label: "品牌与视觉" },
  ];

  return (
    <>
      <SlipBand isFirst>
        <SlipMetaHeader
          title="作品与项目"
          subtitle="历年参与构建的产品、阶段性探索与项目归档"
          serialFormatted={serialFormatted}
        />

        <div className="mt-4 flex flex-wrap items-center gap-1.5 select-none">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onPointerDown={() => {
                  playTactileSound("tick");
                  setFilter(tab.id);
                }}
                className={`px-3 py-1 rounded-full text-[12px] transition-colors duration-100 active:translate-y-[1px] cursor-pointer ${
                  active
                    ? "bg-[#1C1C1A] text-white font-medium"
                    : "bg-black/[0.045] text-[#6E6C64] hover:text-[#1A1A18]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <ul className="space-y-6">
          {filtered.map((project, idx) => {
            const cover = getCleanCover(project.slug, project.image);
            return (
              <li key={project.slug} className="group">
                <Link
                  to="/project/$slug"
                  params={{ slug: project.slug }}
                  onPointerDown={() => playTactileSound("switch")}
                  className="block rounded-[12px] p-2 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.045),0_0_0_1px_rgba(0,0,0,0.065)] transition-transform duration-200 group-hover:-translate-y-0.5"
                >
                  <div className="w-full aspect-[148/83] relative overflow-hidden rounded-[8px] bg-[#161618]">
                    {/* Background Cover Art */}
                    {cover ? (
                      <img
                        src={cover}
                        alt={project.title}
                        decoding="async"
                        loading={idx < 4 ? "eager" : "lazy"}
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.018]"
                      />
                    ) : null}
                  </div>

                  <div className="pt-3 pb-1 px-1.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <h2 className="text-[15px] font-medium text-[#1C1C1A] group-hover:text-black transition-colors">
                        {project.title}
                      </h2>
                      {project.snippet ? (
                        <p className="text-[12.5px] text-[#6E6C64] mt-0.5 leading-relaxed line-clamp-2">
                          {project.snippet}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5 text-[12px] font-mono-tech text-[#8E8C84] shrink-0">
                      <span>{project.year}</span>
                      {project.duty ? (
                        <>
                          <span>·</span>
                          <span>{project.duty}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </SlipBand>
    </>
  );
}
