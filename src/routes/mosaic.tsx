import { Link, createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CopyEmailButton, HairlineArrow, MINIMAL_SOCIALS } from "@/components/minimal/MinimalShell";
import { DecoyMosaicStudio } from "@/components/mosaic/DecoyMosaicStudio";
import { SITE_NAME, SITE_URL, buildPageHead } from "@/lib/seo";

const THEME_STORAGE_KEY = "zuozizhen-minimal-theme";

export const Route = createFileRoute("/mosaic")({
  head: () =>
    buildPageHead({
      title: "防 GPT-6.3 偷看 · 反 AI 假马赛克 | 左子祯",
      description:
        "既然 GPT-6.3 Astra 这么爱破解马赛克，那就先把原文彻底销毁，再埋一句假话打成真马赛克——AI 算 7 分钟也只能算个寂寞。100% 浏览器本地处理，绝不上传图片。",
      path: "/mosaic",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "反 AI 假马赛克 (Decoy Mosaic)",
        url: `${SITE_URL}/mosaic`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (Browser Local)",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CNY",
        },
        author: {
          "@type": "Person",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
    }),
  component: DecoyMosaicPage,
});

function useStudioTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof document !== "undefined") {
      const preset = document.documentElement.dataset.minimalTheme;
      if (preset === "dark" || preset === "light") return preset;
    }
    return "light";
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        document.documentElement.dataset.minimalTheme = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.dataset.minimalTheme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "d" || e.key === "D") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  return { theme, toggle };
}

function DecoyMosaicPage() {
  const { theme, toggle } = useStudioTheme();

  return (
    <div
      data-minimal-theme={theme}
      className="minimal-root min-h-screen selection:bg-[var(--m-fg)] selection:text-[var(--m-bg)]"
    >
      <div aria-hidden="true" className="minimal-grain pointer-events-none fixed inset-0 z-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-56 opacity-30"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(160, 155, 145, 0.12) 0%, transparent 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1060px] flex-col px-5 pt-9 pb-16 sm:px-8 sm:pt-12">
        {/* Top Hairline Navigation */}
        <header className="mb-8 flex items-center justify-between text-[13px] leading-none">
          <Link
            to="/"
            className="group inline-flex items-center gap-1.5 text-[var(--m-fg-3)] transition-colors hover:text-[var(--m-fg)]"
          >
            <HairlineArrow
              direction="left"
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            <span>左子祯</span>
          </Link>

          <button
            type="button"
            onClick={toggle}
            title={theme === "light" ? "深炭墨 (D)" : "暖白纸 (D)"}
            aria-label={theme === "light" ? "切换深色模式" : "切换浅色模式"}
            className="flex h-[14px] w-[14px] shrink-0 cursor-pointer items-center justify-center text-[var(--m-fg-3)] transition-all duration-200 hover:scale-105 hover:text-[var(--m-fg)] active:scale-90"
          >
            <svg
              viewBox="0 0 16 16"
              className="h-[13px] w-[13px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: theme === "dark" ? "rotate(180deg)" : "rotate(0deg)" }}
              fill="none"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.15" />
              <path d="M8 2.5A5.5 5.5 0 0 1 8 13.5V2.5Z" fill="currentColor" />
            </svg>
          </button>
        </header>

        {/* Minimal Header + Prominent Local Privacy Trust Badge */}
        <section className="animate-minimal-enter mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[20px] font-medium leading-[1.35] tracking-[-0.025em] text-[var(--m-fg)] sm:text-[22px]">
              反 AI「假马赛克」
            </h1>
            <p className="mt-1.5 text-[13.5px] leading-[1.75] text-[var(--m-fg-2)]">
              既然 GPT-6.3 这么爱破马赛克，那就把原文彻底销毁，埋一句假话让它算 7 分钟算个寂寞。
            </p>
          </div>

          <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-emerald-600/25 bg-emerald-600/10 px-3 py-1.5 text-[12px] font-medium text-emerald-700 sm:self-end [[data-minimal-theme=dark]_&]:text-emerald-400">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0"
            >
              <path d="M8 2L13 4V7.8C13 10.8 10.9 13.1 8 14C5.1 13.1 3 10.8 3 7.8V4L8 2Z" />
              <path d="M5.9 8.1L7.3 9.5L10.3 6.5" />
            </svg>
            <span>100% 本地处理 · 不会上传图片</span>
          </div>
        </section>

        {/* Main Studio */}
        <main className="flex-1">
          <DecoyMosaicStudio />

          {/* Ultra-concise 3-line Principle Note */}
          <section className="mt-10 grid gap-4 border-t border-[var(--m-border)] pt-7 text-[12.5px] leading-[1.75] text-[var(--m-fg-2)] sm:grid-cols-3">
            <div>
              <p className="font-medium text-[var(--m-fg)]">真马赛克为什么兜不住了？</p>
              <p className="mt-1">
                传统打码只是把原字像素算平均数，笔画信息还藏在灰块里，GPT-6.3 写几行代码就能拼回来。
              </p>
            </div>
            <div>
              <p className="font-medium text-[var(--m-fg)]">这玩意怎么反手坑 AI？</p>
              <p className="mt-1">
                框内原像素一个字节都不读，直接抹平；只吸框外 4px
                底色，再把假话打成马赛克——算越久，上当越准。
              </p>
            </div>
            <div>
              <p className="font-medium text-[var(--m-fg)]">放心，绝不偷看你的原图</p>
              <p className="mt-1">
                100% 在你浏览器本地 Canvas 跑完，断网照样用；导出自动剥掉 EXIF，F12 零请求随便查。
              </p>
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--m-border)] pt-5 text-[12px] leading-none text-[var(--m-fg-3)]">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            {MINIMAL_SOCIALS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="minimal-link-underline transition-colors duration-200 hover:text-[var(--m-fg)]"
              >
                {item.label}
              </a>
            ))}
            <CopyEmailButton />
          </div>

          <span className="font-mono-tech text-[11px] text-[var(--m-fg-4)]">
            zuozizhen.com/mosaic
          </span>
        </footer>
      </div>
    </div>
  );
}
