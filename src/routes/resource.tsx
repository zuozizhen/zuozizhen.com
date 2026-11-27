import { createFileRoute } from "@tanstack/react-router";
import { HairlineArrow, MinimalPage } from "@/components/minimal/MinimalShell";
import { resources } from "@/lib/resources";

export const Route = createFileRoute("/resource")({
  head: () => ({
    meta: [
      { title: "极简模版合集 | 左子祯" },
      { name: "description", content: "左子祯整理的求职简历与个人年终总结模版合集" },
    ],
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
            className="group flex flex-col overflow-hidden rounded-[12px] border border-[var(--m-border)] bg-[var(--m-surface)]/75 shadow-[0_2px_10px_rgba(20,20,18,0.03)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--m-fg-4)] hover:shadow-[0_12px_28px_-14px_rgba(20,20,18,0.16)]"
          >
            {/* Full-bleed Visual Cover */}
            <div className="relative aspect-[322/362] w-full overflow-hidden border-b border-[var(--m-border)] bg-[var(--m-bg)]">
              <img
                src={item.image}
                alt={item.title}
                loading={idx < 2 ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />

              {/* Price / Free Pill Badge */}
              <span
                className={`font-mono-tech absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-medium shadow-xs backdrop-blur-md ${
                  item.isPaid
                    ? "bg-[#141413]/90 text-[#faf9f7]"
                    : "border border-black/10 bg-[#faf9f7]/92 text-[#141413]"
                }`}
              >
                {item.badgeText}
              </span>

              {/* Index Stamp */}
              <span className="font-mono-tech absolute top-3 right-3 rounded-full border border-black/10 bg-[#faf9f7]/88 px-2 py-0.5 text-[10px] text-[#57554f] backdrop-blur-md">
                0{idx + 1}
              </span>
            </div>

            {/* Editorial Metadata & CTA */}
            <div className="flex flex-1 flex-col justify-between p-4.5">
              <div>
                <div className="font-mono-tech text-[10.5px] tracking-[0.04em] text-[var(--m-fg-3)]">
                  {item.platform}
                </div>
                <h2 className="mt-1.5 text-[15px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[13px] leading-[1.7] text-[var(--m-fg-2)]">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--m-border-subtle)] pt-3.5">
                <span className="font-mono-tech text-[11px] text-[var(--m-fg-4)]">
                  {item.isPaid ? "爱发电 · 一次性获取" : "免费领取"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--m-border)] bg-[var(--m-bg)] px-3 py-1 text-[12px] font-medium text-[var(--m-fg)] transition-colors duration-150 group-hover:border-[var(--m-fg)] group-hover:bg-[var(--m-fg)] group-hover:text-[var(--m-bg)]">
                  <span>{item.buttonText}</span>
                  <HairlineArrow
                    direction="up-right"
                    className="transition-transform duration-150 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                  />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </MinimalPage>
  );
}
