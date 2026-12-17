import { createFileRoute, redirect } from "@tanstack/react-router";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import { buildPageHead } from "@/lib/seo";

const ENGLISH_SITE_URL = "https://zanezuo.com";

export const Route = createFileRoute("/en")({
  beforeLoad: () => {
    throw redirect({
      href: ENGLISH_SITE_URL,
      statusCode: 301,
    });
  },
  head: () =>
    buildPageHead({
      title: "Zane Zuo",
      description: "English profile has moved to zanezuo.com.",
      path: "/en",
      noIndex: true,
    }),
  component: EnRedirectPage,
});

function EnRedirectPage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter space-y-3">
        <div className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)] uppercase">
          MOVED TO ZANEZUO.COM
        </div>
        <h1 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
          英文主页已迁移至 zanezuo.com
        </h1>
        <p className="text-[14px] leading-[1.85] text-[var(--m-fg-2)]">
          请访问{" "}
          <a
            href={ENGLISH_SITE_URL}
            className="text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
          >
            zanezuo.com
          </a>
          。
        </p>
      </div>
    </MinimalPage>
  );
}
