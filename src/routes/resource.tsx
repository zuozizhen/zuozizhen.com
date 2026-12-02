import { Link, createFileRoute } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage } from "@/components/minimal/MinimalShell";
import { resources } from "@/lib/resources";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/resource")({
  head: () =>
    buildPageHead({
      title: "极简模版合集 | 左子祯",
      description: "左子祯整理的极简求职简历与个人年终总结模版合集，支持 Figma 与 Notion。",
      path: "/resource",
      image: resources[0]?.image,
    }),
  component: ResourcePage,
});

function ResourcePage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯" showProgress>
      <header className="animate-minimal-enter mb-10">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
            极简模版合集
          </h1>
          <span className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)]">
            0{resources.length} TEMPLATES
          </span>
        </div>
        <p className="mt-2.5 text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
          公开可用的求职简历与个人年终总结模版，兼顾 Figma 自由排版与 Notion 在线文档工作流。
        </p>
      </header>

      <div
        className="animate-minimal-enter grid grid-cols-1 gap-5 sm:grid-cols-2"
        style={{ animationDelay: "45ms" }}
      >
        {resources.map((item, idx) => (
          <a
            key={item.href}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-[683/768] w-full overflow-hidden rounded-[14px] bg-[#f4f3f0] transition-shadow duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.09)] active:opacity-95"
          >
            {/* Full-bleed template artwork kept at exact 683×768 native aspect ratio */}
            <img
              src={item.image}
              alt={item.title}
              width={683}
              height={768}
              loading={idx < 2 ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover:scale-[1.018]"
            />

            {/* Header overlaid inside the artwork's reserved top negative space */}
            <div className="absolute inset-x-0 top-0 p-5 sm:p-[22px]">
              <span
                className={`font-mono-tech inline-flex items-center rounded-full px-2.5 py-[3px] text-[10.5px] font-medium leading-[1.35] tracking-[0.02em] ${
                  item.isPaid
                    ? "bg-[#141413] text-[#faf9f7]"
                    : "bg-white/80 text-[#45433e] ring-1 ring-inset ring-black/[0.06] backdrop-blur-xs"
                }`}
              >
                {item.badgeText}
              </span>

              <h2 className="mt-3 text-[15.5px] font-semibold leading-[1.35] tracking-[-0.02em] text-[#141413]">
                {item.title}
              </h2>

              <span className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] text-[#6b6862] transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-[#141413]">
                <span>{item.buttonText}</span>
                <HairlineArrow
                  direction="up-right"
                  className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                />
              </span>
            </div>

            {/* Crisp inset hairline ring — eliminates outer border anti-aliasing fringe */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-inset ring-black/[0.06] transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:ring-black/[0.1]"
            />
          </a>
        ))}
      </div>

      <footer
        className="animate-minimal-enter mt-14 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[var(--m-border)] pt-6 text-[11.5px] leading-none text-[var(--m-fg-4)]"
        style={{ animationDelay: "80ms" }}
      >
        <span className="font-mono-tech tracking-[0.02em]">Zizhen Studio</span>
        <Link
          to="/terms"
          className="minimal-link-underline transition-colors duration-200 hover:text-[var(--m-fg)]"
        >
          Terms of Service
        </Link>
      </footer>
    </MinimalPage>
  );
}
