import { createFileRoute } from "@tanstack/react-router";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import {
  PerforationRule,
  SlipBand,
  SlipContactStub,
  SlipMetaHeader,
} from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
import { resources } from "@/lib/resources";

export const Route = createFileRoute("/resource")({
  head: () => ({ meta: [{ title: "资源 | 左子祯" }] }),
  component: ResourcePage,
});

function ResourcePage() {
  const { serialFormatted } = useDispenser();

  return (
    <>
      {/* ── TEMPLATES BAND ── */}
      <SlipBand isFirst>
        <SlipMetaHeader
          title="模版与资源"
          subtitle="公开可用的求职简历模版与个人总结模版"
          serialFormatted={serialFormatted}
        />

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {resources.map((res, idx) => (
            <a
              key={res.href}
              href={res.href}
              target="_blank"
              rel="noreferrer"
              onPointerDown={() => playTactileSound("tick")}
              className="rounded-[11px] bg-white p-3 shadow-[0_2px_8px_rgba(0,0,0,0.035),0_0_0_1px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-transform duration-150 flex flex-col justify-between group"
            >
              <div
                className={`card-resource ${res.className} w-full rounded-[7px] border border-black/[0.05] relative overflow-hidden`}
              >
                <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FAF9F5]/95 backdrop-blur-xs px-2.5 py-0.5 font-mono-tech text-[11px] font-medium text-[#1A1A18] shadow-2xs">
                  {res.badgeText}
                </span>
              </div>

              <div className="pt-3 px-0.5 flex items-center justify-between gap-2 border-t border-dashed border-black/[0.09] mt-3">
                <div>
                  <div className="font-mono-tech text-[10px] text-[#9A988F]">
                    VOUCHER 0{idx + 1}
                  </div>
                  <h3 className="text-[13.5px] font-medium text-[#1A1A18] mt-0.5">{res.title}</h3>
                </div>
                <span className="skeuo-key rounded-full px-3 py-1 text-[11.5px] text-[#1A1A18] shrink-0">
                  获取 ↗
                </span>
              </div>
            </a>
          ))}
        </div>
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <SlipContactStub showAiTelegraph={false} compact />
      </SlipBand>
    </>
  );
}
