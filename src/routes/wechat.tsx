import { createFileRoute } from "@tanstack/react-router";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/wechat")({
  head: () =>
    buildPageHead({
      title: "微信公众号 | 左子祯",
      description: "微信扫一扫关注左子祯微信公众号，获取日常更新、项目动态与随笔。",
      path: "/wechat",
    }),
  component: WechatPage,
});

function WechatPage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter">
        <h1 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
          微信公众号
        </h1>
        <p className="mt-2.5 text-[14px] text-[var(--m-fg-3)]">
          微信扫一扫关注日常更新、项目动态与随笔。
        </p>

        <div className="mt-10 inline-flex flex-col items-start gap-3">
          <div className="rounded-[8px] border border-[var(--m-border)] bg-white p-3">
            <img
              src="https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/7ea8e596-ee1f-42cd-2c3e-60748825b500/public"
              className="h-44 w-44 rounded-[4px] object-contain"
              alt="左子祯微信公众号二维码"
            />
          </div>
          <span className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)]">
            WECHAT OFFICIAL ACCOUNT
          </span>
        </div>
      </div>
    </MinimalPage>
  );
}
