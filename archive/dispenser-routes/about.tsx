import { createFileRoute } from "@tanstack/react-router";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import { CAREER_TIMELINE } from "@/components/dispenser/data";
import {
  PerforationRule,
  SlipBand,
  SlipContactStub,
  SlipMetaHeader,
} from "@/components/dispenser/PaperPrimitives";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "关于 | 左子祯" }] }),
  component: AboutPage,
});

function AboutPage() {
  const { serialFormatted } = useDispenser();

  return (
    <>
      {/* ── BAND 1: SELF-INTRODUCTION ── */}
      <SlipBand isFirst>
        <SlipMetaHeader
          title="关于左子祯"
          subtitle="过往经历与正在探索的方向"
          serialFormatted={serialFormatted}
        />

        <div className="mt-5 space-y-3.5 text-[14.2px] leading-[1.9] text-[#45433D]">
          <p>
            嗨，我是左子祯。喜欢研究有生命力的事物，并亲自动手把想法做成具体的产品或内容。过往曾在锤子科技与字节跳动工作，长期围绕软件工具、产品体验与独立构建展开实践。
          </p>
          <p>
            2018 年发起{" "}
            <a
              href="https://figmachina.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#181816] underline decoration-black/25 hover:decoration-black underline-offset-4"
            >
              FigmaChina
            </a>
            ，2019 年作为{" "}
            <a
              href="https://mastergo.com"
              target="_blank"
              rel="noreferrer"
              className="text-[#181816] underline decoration-black/25 hover:decoration-black underline-offset-4"
            >
              MasterGo
            </a>{" "}
            一号员工参与从零到一构建这款在线协同工具，后参与 Creatie 的早期打造；同时先后做了{" "}
            <a
              href="https://notionchina.co"
              target="_blank"
              rel="noreferrer"
              className="text-[#181816] underline decoration-black/25 hover:decoration-black underline-offset-4"
            >
              NotionChina
            </a>{" "}
            以及个人通讯《堆栈 Stack》。
          </p>
        </div>
      </SlipBand>

      <PerforationRule label="过往节点 · MILESTONES" />

      {/* ── BAND 3: MILESTONES ── */}
      <SlipBand>
        <ul className="divide-y divide-dashed divide-black/[0.08]">
          {CAREER_TIMELINE.map((item) => (
            <li key={item.org} className="py-3 first:pt-0 last:pb-0 space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[14.5px] font-medium text-[#181816]">{item.org}</span>
                  <span className="text-[12.5px] text-[#75736B]">{item.role}</span>
                </div>
                <span className="font-mono-tech text-[11.5px] text-[#9A988F]">{item.period}</span>
              </div>
              <p className="text-[12.5px] text-[#6E6C64]">{item.detail}</p>
            </li>
          ))}
        </ul>
      </SlipBand>

      <PerforationRule />

      {/* ── BAND 4: AI TWIN & CONTACT STUB ── */}
      <SlipBand>
        <SlipContactStub showAiTelegraph />
      </SlipBand>
    </>
  );
}
