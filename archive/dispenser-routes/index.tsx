import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import { CURATED_WORKS, INDIE_PROJECTS } from "@/components/dispenser/data";
import {
  PerforationRule,
  SlipBand,
  SlipContactStub,
  SlipMetaHeader,
} from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
import { getRecentBlogList, getRecentProjectList } from "@/lib/content-list";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "左子祯" }, { name: "description", content: "左子祯的个人空间" }],
  }),
  component: HomePage,
});

function HomePage() {
  const { serialFormatted } = useDispenser();
  const [workIdx, setWorkIdx] = useState(0);
  const [plateIdx, setPlateIdx] = useState(0);

  const blogs = getRecentBlogList();
  const projects = getRecentProjectList();
  const activeWork = CURATED_WORKS[workIdx] ?? CURATED_WORKS[0];
  const currentPlateIdx = plateIdx % activeWork.plates.length;

  // Warm image cache in idle time so switching works & plates is 0ms instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const work of CURATED_WORKS) {
        for (const src of work.plates) {
          const img = new Image();
          img.decoding = "async";
          img.src = src;
        }
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      {/* ── BAND 1: PERSONAL PREFACE ── */}
      <SlipBand isFirst>
        <SlipMetaHeader title="左子祯" serialFormatted={serialFormatted} />

        <p className="mt-4 text-[13.8px] leading-[1.86] text-[#4E4C45]">
          喜欢动手把想法做成具体的事物，对软件工具、技术演进、商业与生活里的可能性保持好奇。过往曾在锤子科技与字节跳动工作，作为一号员工参与从零构建{" "}
          <Link
            to="/project/$slug"
            params={{ slug: "mastergo" }}
            onPointerDown={() => playTactileSound("soft")}
            className="text-[#1A1A18] underline decoration-black/25 hover:decoration-black underline-offset-4"
          >
            MasterGo
          </Link>
          ，后参与{" "}
          <Link
            to="/project/$slug"
            params={{ slug: "creatie-logo" }}
            onPointerDown={() => playTactileSound("soft")}
            className="text-[#1A1A18] underline decoration-black/25 hover:decoration-black underline-offset-4"
          >
            Creatie
          </Link>{" "}
          的早期打造，也独立发起过多个内容与工具项目。
        </p>
      </SlipBand>

      <PerforationRule />

      {/* ── BAND 2: AI TWIN TELEGRAPH & STACK SUBSCRIPTION (TOP) ── */}
      <SlipBand>
        <SlipContactStub showAiTelegraph />
      </SlipBand>

      <PerforationRule />

      {/* ── BAND 3: PROJECTS & PAST WORKS ── */}
      <SlipBand>
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[13.5px] font-medium text-[#1C1C1A]">参与构建的作品与项目</h2>
            <Link
              to="/project"
              onPointerDown={() => playTactileSound("soft")}
              className="text-[12px] text-[#7A7870] hover:text-[#1A1A18] transition-colors"
            >
              全部 {projects.length} 项 →
            </Link>
          </div>

          {/* Tactile Project Selector Pills */}
          <div className="flex flex-wrap gap-1.5 select-none">
            {CURATED_WORKS.map((w, idx) => {
              const active = workIdx === idx;
              return (
                <button
                  key={w.slug}
                  type="button"
                  onPointerDown={() => {
                    playTactileSound("tick");
                    setWorkIdx(idx);
                    setPlateIdx(0);
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] transition-colors duration-100 active:translate-y-[1px] cursor-pointer ${
                    active
                      ? "bg-[#1C1C1A] text-white font-medium shadow-2xs"
                      : "bg-black/[0.045] text-[#6A6860] hover:bg-black/[0.08] hover:text-[#1A1A18]"
                  }`}
                >
                  {w.title}
                </button>
              );
            })}
          </div>

          {/* Mounted White Photographic Plate (GPU Crossfaded Stack) */}
          <div className="rounded-[10px] p-1.5 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.065)] select-none">
            <button
              type="button"
              onPointerDown={() => {
                playTactileSound("tick");
                setPlateIdx((i) => (i + 1) % activeWork.plates.length);
              }}
              title="点击画面切换下一张预览"
              className="w-full aspect-[148/83] relative overflow-hidden rounded-[6px] bg-[#161618] cursor-pointer group block"
            >
              {activeWork.plates.map((src, idx) => (
                <img
                  key={src}
                  src={src}
                  alt={activeWork.title}
                  decoding="async"
                  draggable={false}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-150 ease-out ${
                    idx === currentPlateIdx ? "opacity-100 z-0" : "opacity-0 -z-10"
                  }`}
                />
              ))}
            </button>
          </div>

          {/* Plate Switcher + Detail Link */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
            <div className="text-[12.5px] text-[#66645C] leading-relaxed">
              <span className="font-mono-tech text-[#94928A] mr-2">{activeWork.year}</span>
              <span>{activeWork.role}</span>
              <span className="mx-1.5 text-black/20">·</span>
              <span>{activeWork.note}</span>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 select-none">
              <div className="flex items-center gap-1">
                {activeWork.plates.map((p, idx) => (
                  <button
                    key={p}
                    type="button"
                    onPointerDown={() => {
                      playTactileSound("tick");
                      setPlateIdx(idx);
                    }}
                    className={`w-5.5 h-5.5 rounded-full font-mono-tech text-[10.5px] cursor-pointer transition-colors duration-100 active:translate-y-[1px] ${
                      currentPlateIdx === idx
                        ? "bg-[#1C1C1A] text-white"
                        : "bg-black/[0.05] text-[#7A7870] hover:bg-black/[0.1]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <Link
                to="/project/$slug"
                params={{ slug: activeWork.slug }}
                onPointerDown={() => playTactileSound("switch")}
                className="text-[12.5px] font-medium text-[#1A1A18] underline underline-offset-4 hover:opacity-70"
              >
                查看详情 →
              </Link>
            </div>
          </div>
        </div>
      </SlipBand>

      <PerforationRule />

      {/* ── BAND 4: INDEPENDENT PROJECTS ── */}
      <SlipBand>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[13.5px] font-medium text-[#1C1C1A]">独立项目与专栏</h2>
            <Link
              to="/resource"
              onPointerDown={() => playTactileSound("soft")}
              className="text-[12px] text-[#7A7870] hover:text-[#1A1A18] transition-colors"
            >
              更多资源 →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {INDIE_PROJECTS.map((item) => (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                onPointerDown={() => playTactileSound("tick")}
                className="rounded-[9px] bg-white/80 hover:bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_0_0_1px_rgba(0,0,0,0.055)] transition-colors duration-150 group"
              >
                <div className="flex items-center justify-between text-[13px] font-medium text-[#1C1C1A]">
                  <span>{item.title}</span>
                  <span className="font-mono-tech text-[10.5px] text-[#9A988F] group-hover:text-[#1A1A18]">
                    {item.year} ↗
                  </span>
                </div>
                <p className="text-[11.5px] text-[#78766E] mt-1 leading-relaxed line-clamp-2">
                  {item.desc}
                </p>
              </a>
            ))}
          </div>
        </div>
      </SlipBand>

      <PerforationRule />

      {/* ── BAND 5: RECENT ESSAYS ── */}
      <SlipBand>
        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[13.5px] font-medium text-[#1C1C1A]">近期文章与随笔</h2>
            <Link
              to="/blog"
              onPointerDown={() => playTactileSound("soft")}
              className="text-[12px] text-[#7A7870] hover:text-[#1A1A18] transition-colors"
            >
              全部 {blogs.length} 篇 →
            </Link>
          </div>

          <ul className="divide-y divide-dashed divide-black/[0.08]">
            {blogs.slice(0, 5).map((blog) => (
              <li key={blog.slug}>
                <Link
                  to="/blog/$slug"
                  params={{ slug: blog.slug }}
                  onPointerDown={() => playTactileSound("soft")}
                  className="py-2.5 flex items-baseline justify-between gap-4 group"
                >
                  <span className="text-[13.8px] text-[#262522] group-hover:text-black group-hover:translate-x-0.5 transition-transform duration-150 truncate">
                    {blog.title}
                  </span>
                  <span className="font-mono-tech text-[11.5px] text-[#9A988F] shrink-0">
                    {blog.formattedDate}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SlipBand>
    </>
  );
}
