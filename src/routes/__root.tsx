import { HeadContent, Link, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { MinimalPage } from "@/components/minimal/MinimalShell";
import styles from "@/styles/globals.css?url";
import terminalStyles from "@/styles/terminal.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#faf9f7" },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "stylesheet", href: terminalStyles },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg?v=3" },
      { rel: "apple-touch-icon", href: "/icon.png" },
    ],
    scripts: [
      {
        src: "https://www.googletagmanager.com/gtag/js?id=G-SVF5XKEMWE",
        async: true,
      },
      {
        children:
          "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-SVF5XKEMWE');",
      },
      {
        src: "https://app.lemonsqueezy.com/js/lemon.js",
        async: true,
      },
    ],
  }),
  component: RootDocument,
  notFoundComponent: () => (
    <MinimalPage centered>
      <div className="space-y-3">
        <div className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">404</div>
        <h1 className="text-[16px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
          页面不存在
        </h1>
        <p className="text-[14px] leading-[1.8] text-[var(--m-fg-2)]">该地址可能已归档或移动。</p>
        <div className="pt-2">
          <Link
            to="/"
            className="text-[13.5px] text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
          >
            返回首页
          </Link>
        </div>
      </div>
    </MinimalPage>
  ),
  errorComponent: ({ error }) => (
    <Document>
      <MinimalPage centered>
        <div className="space-y-3">
          <div className="font-mono-tech text-[11.5px] text-[var(--m-accent)]">ERROR</div>
          <h1 className="text-[16px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
            页面加载异常
          </h1>
          <p className="text-[14px] leading-[1.8] text-[var(--m-fg-2)]">
            {error instanceof Error ? error.message : "发生了未知异常"}
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="text-[13.5px] text-[var(--m-fg)] underline decoration-[var(--m-fg-4)] underline-offset-4 transition-colors hover:decoration-[var(--m-fg)]"
            >
              返回首页
            </Link>
          </div>
        </div>
      </MinimalPage>
    </Document>
  ),
});

function RootDocument() {
  return (
    <Document>
      <OpenPanelClient />
      <Outlet />
    </Document>
  );
}

function OpenPanelClient() {
  useEffect(() => {
    void import("@/openpanel");
  }, []);

  return null;
}

function Document({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <HeadContent />
      </head>
      <body className="antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
