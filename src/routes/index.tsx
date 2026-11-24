import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BeijingClock,
  MinimalPage,
  MinimalSlotMeta,
  MinimalSpringList,
} from "@/components/minimal/MinimalShell";
import { getRecentBlogList, getRecentProjectList } from "@/lib/content-list";
import { resources } from "@/lib/resources";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "左子祯" }, { name: "description", content: "左子祯的个人空间" }],
  }),
  component: HomePage,
});

const HOME_ROUTES = ["/project", "/blog", "/resource", "/about"] as const;

function HomePage() {
  const navigate = useNavigate();
  const projects = getRecentProjectList();
  const blogs = getRecentBlogList();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  // Zero-UI keyboard navigation: ↑ / ↓ glides the highlight pill, Enter opens, 1-4 jumps directly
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
    { to: "/project" as const, label: "作品", count: String(projects.length) },
    { to: "/blog" as const, label: "文章", count: String(blogs.length) },
    { to: "/resource" as const, label: "资源", count: String(resources.length) },
    { to: "/about" as const, label: "关于", count: undefined },
  ];

  return (
    <MinimalPage centered>
      {/* Identity & live astronomical Beijing clock */}
      <header className="animate-minimal-enter mb-14">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-[16px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">左子祯</h1>
          <BeijingClock />
        </div>
        <p className="mt-3 text-[14px] leading-[1.8] text-[var(--m-fg-2)]">
          做工具，写东西。参与构建过 MasterGo 与 Creatie。
        </p>
      </header>

      {/* Quiet, optically aligned navigation */}
      <MinimalSpringList
        as="nav"
        ariaLabel="主导航"
        className="animate-minimal-enter"
        delay={50}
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
