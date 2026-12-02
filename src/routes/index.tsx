import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BeijingClock,
  HairlineArrow,
  MinimalPage,
  MinimalSlotMeta,
  MinimalSpringList,
} from "@/components/minimal/MinimalShell";
import { getRecentBlogList, getRecentProjectList } from "@/lib/content-list";
import { resources } from "@/lib/resources";
import { buildHomeJsonLd, buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    buildPageHead({
      title: "左子祯",
      description: "左子祯的个人网站：做工具，写东西，让生活与思考更有秩序。",
      path: "/",
      jsonLd: buildHomeJsonLd(),
    }),
  component: HomePage,
});

const HOME_ROUTES = ["/project", "/blog", "/about"] as const;
const STUDIO_URL = "https://studio.zuozizhen.com";

function TemplatePackIcon({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="1.2"
      />
      <rect x="6" y="5.5" width="16" height="5" rx="1.8" fill="currentColor" fillOpacity="0.22" />
      <rect x="6" y="12.5" width="16" height="10" rx="2" fill="currentColor" fillOpacity="0.82" />
      <path
        d="M9.5 16H16.5M9.5 19H14"
        stroke="var(--m-bg)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const projects = getRecentProjectList();
  const blogs = getRecentBlogList();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  // Zero-UI keyboard navigation: ↑ / ↓ glides the highlight pill, Enter opens, 1-3 jumps directly, t -> Templates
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

      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setActiveIdx((prev) => (prev === null ? 0 : (prev + 1) % HOME_ROUTES.length));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setActiveIdx((prev) =>
          prev === null
            ? HOME_ROUTES.length - 1
            : (prev - 1 + HOME_ROUTES.length) % HOME_ROUTES.length,
        );
      } else if (e.key === "Enter" && activeIdx !== null) {
        e.preventDefault();
        void navigate({ to: HOME_ROUTES[activeIdx] });
      } else if (e.key === "t" || e.key === "T") {
        e.preventDefault();
        window.open(STUDIO_URL, "_blank", "noopener,noreferrer");
      } else if (e.key >= "1" && e.key <= String(HOME_ROUTES.length)) {
        const idx = Number(e.key) - 1;
        e.preventDefault();
        void navigate({ to: HOME_ROUTES[idx] });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, navigate]);

  const items = [
    { to: "/project" as const, label: "项目", count: String(projects.length) },
    { to: "/blog" as const, label: "文章", count: String(blogs.length) },
    { to: "/about" as const, label: "关于", count: undefined },
  ];

  return (
    <MinimalPage centered>
      {/* Identity & live astronomical Beijing clock */}
      <header className="animate-minimal-enter mb-10">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[16px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">左子祯</h1>
          <BeijingClock />
        </div>
        <p className="mt-3 text-[14px] leading-[1.8] text-[var(--m-fg-2)]">
          做工具，写东西，让生活与思考更有秩序。
        </p>
      </header>

      {/* Featured Template Pack — Zizhen Studio */}
      <section
        className="animate-minimal-enter mb-8"
        style={{ animationDelay: "35ms" }}
        aria-label="极简模版合集"
      >
        <a
          href={STUDIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-4 rounded-[8px] border border-[var(--m-border)] bg-[var(--m-surface)]/70 px-3.5 py-3 transition-colors duration-200 hover:bg-[var(--m-hover)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <TemplatePackIcon className="h-[22px] w-[22px] text-[var(--m-fg)]" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
                  极简模版合集
                </span>
                <span className="font-mono-tech text-[10.5px] text-[var(--m-fg-4)]">
                  0{resources.length}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[12.5px] text-[var(--m-fg-3)]">
                简历与个人年终总结模版 · studio.zuozizhen.com
              </p>
            </div>
          </div>

          <HairlineArrow
            direction="up-right"
            className="text-[var(--m-fg-3)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--m-fg)]"
          />
        </a>
      </section>

      {/* Quiet, optically aligned navigation */}
      <MinimalSpringList
        as="nav"
        ariaLabel="主导航"
        className="animate-minimal-enter"
        delay={70}
        activeIndex={activeIdx}
        onHoverIndex={setActiveIdx}
      >
        {items.map((item, idx) => (
          <Link
            key={item.to}
            to={item.to}
            data-spring-item
            className="group relative z-10 flex items-center justify-between px-3 py-[11px] text-[14.5px] text-[var(--m-fg)]"
          >
            <span>{item.label}</span>
            <MinimalSlotMeta text={item.count} active={activeIdx === idx} />
          </Link>
        ))}
      </MinimalSpringList>
    </MinimalPage>
  );
}
