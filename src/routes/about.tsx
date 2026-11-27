import { createFileRoute } from "@tanstack/react-router";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import { CAREER_TIMELINE } from "@/lib/career";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () =>
    buildPageHead({
      title: "关于 | 左子祯",
      description:
        "关于左子祯：曾在锤子科技、字节跳动工作，曾任 MasterGo 产品设计负责人与 Creatie 设计中心负责人。",
      path: "/about",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <h1 className="animate-minimal-enter mb-6 text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
        关于
      </h1>

      <p
        className="animate-minimal-enter text-[14.5px] leading-[1.9] text-[var(--m-fg-2)]"
        style={{ animationDelay: "30ms" }}
      >
        喜欢动手把想法做成具体的事物，对软件工具、技术演进、商业与生活里的可能性保持好奇。过往曾在锤子科技与字节跳动工作，作为一号员工参与从零构建
        MasterGo，后参与 Creatie 的早期打造，也独立发起过多个内容与工具项目。
      </p>

      <section className="animate-minimal-enter mt-14" style={{ animationDelay: "60ms" }}>
        <h2 className="mb-4 text-[12px] tracking-[0.02em] text-[var(--m-fg-3)]">经历</h2>
        <div className="flex flex-col gap-5">
          {CAREER_TIMELINE.map((item) => (
            <div key={`${item.period}-${item.org}`}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[14.5px] text-[var(--m-fg)]">{item.org}</span>
                <span className="font-mono-tech shrink-0 text-[12px] text-[var(--m-fg-4)]">
                  {item.period}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[var(--m-fg-3)]">
                {item.role} · {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </MinimalPage>
  );
}
