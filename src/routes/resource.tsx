import { createFileRoute, redirect } from "@tanstack/react-router";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import { buildPageHead } from "@/lib/seo";

const STUDIO_URL = "https://studio.zuozizhen.com";

export const Route = createFileRoute("/resource")({
  beforeLoad: () => {
    throw redirect({
      href: STUDIO_URL,
      statusCode: 301,
    });
  },
  head: () =>
    buildPageHead({
      title: "极简模版合集 | Zizhen Studio",
      description: "极简模版合集已迁移至 Zizhen Studio (studio.zuozizhen.com)。",
      path: "/resource",
      noIndex: true,
    }),
  component: ResourceRedirectPage,
});

function ResourceRedirectPage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter space-y-3">
        <div className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)] uppercase">
          MOVED TO STUDIO
        </div>
        <h1 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
          极简模版合集已迁移至 Zizhen Studio
        </h1>
        <p className="text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
          请访问{" "}
          <a
            href={STUDIO_URL}
            className="text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
          >
            studio.zuozizhen.com
          </a>{" "}
          获取全部简历与个人年终总结模版。
        </p>
      </div>
    </MinimalPage>
  );
}
