import { Link, createFileRoute } from "@tanstack/react-router";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import { PerforationRule, SlipBand, SlipMetaHeader } from "@/components/dispenser/PaperPrimitives";

export const Route = createFileRoute("/wechat")({
  head: () => ({ meta: [{ title: "微信公众号 | 左子祯" }] }),
  component: WechatPage,
});

function WechatPage() {
  const { serialFormatted } = useDispenser();

  return (
    <>
      <SlipBand isFirst>
        <SlipMetaHeader
          backTo="/"
          backLabel="首页概览"
          title="微信公众号"
          subtitle="微信扫一扫下方二维码，关注日常更新、项目动态与随笔"
          serialFormatted={serialFormatted}
        />

        <div className="my-8 flex flex-col items-center gap-3">
          <div className="p-3 rounded-[14px] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.07)]">
            <img
              src="https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/7ea8e596-ee1f-42cd-2c3e-60748825b500/public"
              className="w-48 h-48 rounded-[8px] object-contain"
              alt="左子祯微信公众号二维码"
            />
          </div>
          <span className="font-mono-tech text-[11.5px] text-[#8E8C84]">
            WECHAT OFFICIAL ACCOUNT
          </span>
        </div>
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <div className="flex items-center justify-between text-[12.5px] text-[#75736B]">
          <span>亦可直接来信交流：zuozizhen@gmail.com</span>
          <Link to="/about" className="text-[#1A1A18] font-medium underline underline-offset-4">
            关于我 →
          </Link>
        </div>
      </SlipBand>
    </>
  );
}
