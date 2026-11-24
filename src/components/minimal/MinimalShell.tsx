"use client";

import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export const MINIMAL_SOCIALS = [
  { label: "X", href: "https://twitter.com/zuozizhen" },
  { label: "GitHub", href: "https://github.com/zuozizhen" },
  {
    label: "小红书",
    href: "https://www.xiaohongshu.com/user/profile/5c5f7e25000000001000fc79",
  },
  { label: "Substack", href: "https://zuozizhen.substack.com" },
] as const;

const EMAIL_ADDRESS = "zuozizhen@gmail.com";
const THEME_STORAGE_KEY = "zuozizhen-minimal-theme";

function useMinimalTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}

/** Hairline geometric arrows — consistent 1.2px stroke weight across the entire site */
export function HairlineArrow({
  direction = "right",
  className = "",
}: {
  direction?: "left" | "right" | "up-right";
  className?: string;
}) {
  if (direction === "up-right") {
    return (
      <svg
        viewBox="0 0 12 12"
        className={`h-[11px] w-[11px] shrink-0 ${className}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 9L9 3" />
        <path d="M4.2 3H9V7.8" />
      </svg>
    );
  }

  if (direction === "left") {
    return (
      <svg
        viewBox="0 0 12 12"
        className={`h-[11px] w-[11px] shrink-0 ${className}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9.5 6H2.5" />
        <path d="M5.5 3L2.5 6L5.5 9" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 12 12"
      className={`h-[11px] w-[11px] shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 6H9.5" />
      <path d="M6.5 3L9.5 6L6.5 9" />
    </svg>
  );
}

/**
 * Astronomical micro-glyph + Beijing time:
 * A 13px hairline horizon arc where the sun dot tracks real Beijing daylight (06:00–18:00),
 * resting quietly below the horizon at night.
 */
export function BeijingClock() {
  const [clock, setClock] = useState<{ label: string; hourFloat: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Shanghai",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(now);
      const hh = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
      const mm = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
      const label = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
      setClock({ label, hourFloat: hh + mm / 60 });
    };
    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  const hourFloat = clock?.hourFloat ?? 12;
  const isDay = hourFloat >= 6 && hourFloat <= 18;
  // Map 06:00 -> PI (left horizon) to 18:00 -> 0 (right horizon)
  const dayProgress = Math.min(1, Math.max(0, (hourFloat - 6) / 12));
  const angle = Math.PI * (1 - dayProgress);
  const cx = 7 + Math.cos(angle) * 4.4;
  const cy = 9.5 - Math.sin(angle) * 4.4;

  return (
    <span
      className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] tracking-[0.04em] text-[var(--m-fg-4)]"
      title="北京时间"
    >
      <svg
        viewBox="0 0 14 12"
        className="h-[11px] w-[13px] shrink-0"
        fill="none"
        aria-hidden="true"
      >
        {/* Horizon line */}
        <line
          x1="1.2"
          y1="9.5"
          x2="12.8"
          y2="9.5"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
        {/* Daylight arc */}
        <path
          d="M2.6 9.5A4.4 4.4 0 0 1 11.4 9.5"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeOpacity="0.35"
          strokeDasharray="1.2 1.4"
        />
        {isDay ? (
          <circle cx={cx} cy={cy} r="1.35" fill="currentColor" />
        ) : (
          <circle cx="7" cy="5.4" r="1.35" stroke="currentColor" strokeWidth="0.95" fill="none" />
        )}
      </svg>
      <span>{clock ? clock.label : "BJ"}</span>
    </span>
  );
}

/**
 * Shared gliding highlight list with a hairline 1.5px vertical tick on the left edge:
 * Optically outdented (-mx-3 px-3) so typography stays dead-flush.
 * Supports both pointer hover and external keyboard activeIndex.
 */
export function MinimalSpringList({
  children,
  className = "",
  ariaLabel,
  as = "div",
  delay = 0,
  activeIndex = null,
  onHoverIndex,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  as?: "div" | "nav";
  delay?: number;
  activeIndex?: number | null;
  onHoverIndex?: (idx: number | null) => void;
}) {
  const containerRef = useRef<HTMLDivElement & HTMLElement>(null);
  const [pill, setPill] = useState<{ top: number; height: number; visible: boolean }>({
    top: 0,
    height: 0,
    visible: false,
  });

  const syncToElement = useCallback((el: HTMLElement | null) => {
    const container = containerRef.current;
    if (!container || !el) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const cRect = container.getBoundingClientRect();
    const tRect = el.getBoundingClientRect();
    setPill({
      top: tRect.top - cRect.top,
      height: tRect.height,
      visible: true,
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const container = containerRef.current;
    if (!container) return;
    const items = container.querySelectorAll<HTMLElement>("[data-spring-item]");
    syncToElement(items[activeIndex] ?? null);
  }, [activeIndex, syncToElement]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-spring-item]");
      if (!target || !container.contains(target)) return;

      syncToElement(target);
      if (onHoverIndex) {
        const items = Array.from(container.querySelectorAll<HTMLElement>("[data-spring-item]"));
        const idx = items.indexOf(target);
        if (idx !== -1) onHoverIndex(idx);
      }
    },
    [syncToElement, onHoverIndex],
  );

  const handlePointerLeave = useCallback(() => {
    setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    onHoverIndex?.(null);
  }, [onHoverIndex]);

  const Tag = as;

  return (
    <Tag
      ref={containerRef}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={`relative -mx-3 flex flex-col ${className}`}
    >
      {/* Gliding highlight surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 left-0 rounded-[7px] bg-[var(--m-hover)] transition-[transform,height,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: `translate3d(0, ${pill.top}px, 0)`,
          height: `${pill.height}px`,
          opacity: pill.visible ? 1 : 0,
        }}
      />
      {children}
    </Tag>
  );
}

/**
 * Vertical slot-swap meta indicator:
 * Quietly shows a count/date at rest, and rolls up into a fine hairline geometric arrow on hover.
 */
export function MinimalSlotMeta({
  text,
  external = false,
  active = false,
}: {
  text?: string;
  external?: boolean;
  active?: boolean;
}) {
  const arrow = <HairlineArrow direction={external ? "up-right" : "right"} />;

  if (!text) {
    return (
      <span
        className={`inline-flex h-[18px] shrink-0 items-center justify-end text-[var(--m-fg-3)] transition-opacity duration-200 ${
          active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
      >
        {arrow}
      </span>
    );
  }

  return (
    <span className="font-mono-tech relative inline-flex h-[18px] min-w-[14px] shrink-0 items-center justify-end overflow-hidden text-[12px]">
      <span
        className={`text-[var(--m-fg-4)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? "-translate-y-full" : "group-hover:-translate-y-full"
        }`}
      >
        {text}
      </span>
      <span
        className={`absolute inset-0 flex items-center justify-end text-[var(--m-fg-2)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? "translate-y-0" : "translate-y-full group-hover:translate-y-0"
        }`}
      >
        {arrow}
      </span>
    </span>
  );
}

export function MinimalReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-30 h-[1.5px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-[var(--m-fg)] opacity-25 transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/** Inline copy-to-clipboard email button with zero-toast in-place confirmation */
function CopyEmailButton() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title={`复制邮箱 ${EMAIL_ADDRESS}`}
      className="minimal-link-underline cursor-pointer transition-colors duration-200 hover:text-[var(--m-fg)]"
    >
      {copied ? <span className="text-[var(--m-fg)]">已复制</span> : "邮件"}
    </button>
  );
}

/** Restrained 13px geometric eclipse dial for Warm Paper / Matte Charcoal (shortcut: d) */
function ThemeEclipse({ theme, onToggle }: { theme: "light" | "dark"; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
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
  );
}

function MinimalBackdrop() {
  return (
    <>
      <div aria-hidden="true" className="minimal-grain pointer-events-none fixed inset-0 z-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-56 opacity-30"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(160, 155, 145, 0.12) 0%, transparent 100%)",
        }}
      />
    </>
  );
}

export function MinimalPage({
  children,
  centered = false,
  backTo,
  backLabel = "左子祯",
  maxWidth = "max-w-[560px]",
  showProgress = false,
}: {
  children: ReactNode;
  centered?: boolean;
  backTo?: string;
  backLabel?: string;
  maxWidth?: string;
  showProgress?: boolean;
}) {
  const { theme, toggle } = useMinimalTheme();
  const navigate = useNavigate();

  // Silent, zero-UI keyboard shortcuts: `d` toggles theme, `Escape` steps back on subpages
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
      } else if (e.key === "Escape" && !centered) {
        e.preventDefault();
        void navigate({ to: backTo ?? "/" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle, centered, backTo, navigate]);

  if (centered) {
    return (
      <div
        data-minimal-theme={theme}
        className="minimal-root flex min-h-screen flex-col items-center justify-center px-6 pt-12 pb-24 sm:pb-28 selection:bg-[var(--m-fg)] selection:text-[var(--m-bg)]"
      >
        <MinimalBackdrop />

        <div className="relative z-10 w-full max-w-[392px]">
          <main>{children}</main>

          <footer className="mt-14 flex items-center justify-between gap-4 border-t border-[var(--m-border)] pt-6 text-[12px] leading-none text-[var(--m-fg-3)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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

            <ThemeEclipse theme={theme} onToggle={toggle} />
          </footer>
        </div>
      </div>
    );
  }

  return (
    <div
      data-minimal-theme={theme}
      className="minimal-root min-h-screen selection:bg-[var(--m-fg)] selection:text-[var(--m-bg)]"
    >
      <MinimalBackdrop />
      {showProgress ? <MinimalReadingProgress /> : null}

      <div
        className={`relative z-10 mx-auto flex min-h-screen w-full flex-col px-6 pt-14 pb-24 sm:pt-20 ${maxWidth}`}
      >
        <header className="mb-16 flex items-center justify-between text-[13px] leading-none">
          <Link
            to={backTo ?? "/"}
            className="group inline-flex items-center gap-1.5 text-[var(--m-fg-3)] transition-colors hover:text-[var(--m-fg)]"
          >
            <HairlineArrow
              direction="left"
              className="transition-transform duration-150 group-hover:-translate-x-0.5"
            />
            <span>{backLabel}</span>
          </Link>

          <ThemeEclipse theme={theme} onToggle={toggle} />
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

/**
 * Minimal prose renderer:
 * - Hovering any code block fades in a quiet "复制" button
 */
export function MinimalProse({
  html,
  coverSrc,
  coverAlt,
  coverAspectClass = "max-h-[360px] w-full object-cover",
}: {
  html: string;
  coverSrc?: string;
  coverAlt?: string;
  coverAspectClass?: string;
}) {
  const proseRef = useRef<HTMLDivElement>(null);

  // Inject quiet hover-only copy buttons into all <pre> blocks
  useEffect(() => {
    const root = proseRef.current;
    if (!root) return;

    const pres = Array.from(root.querySelectorAll("pre"));
    const cleanups: Array<() => void> = [];

    for (const pre of pres) {
      if (pre.querySelector(".minimal-code-copy")) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "minimal-code-copy";
      btn.textContent = "复制";

      let timer: number | null = null;
      const onClick = async () => {
        const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(code.trimEnd());
          btn.textContent = "已复制";
          btn.dataset.copied = "true";
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            btn.textContent = "复制";
            delete btn.dataset.copied;
          }, 1500);
        } catch {
          // ignore clipboard errors
        }
      };

      btn.addEventListener("click", onClick);
      pre.appendChild(btn);
      cleanups.push(() => {
        if (timer) window.clearTimeout(timer);
        btn.removeEventListener("click", onClick);
        btn.remove();
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [html]);

  return (
    <>
      {coverSrc ? (
        <div className="mb-10 overflow-hidden rounded-[6px] border border-[var(--m-border)] bg-[var(--m-surface)]">
          <img src={coverSrc} alt={coverAlt || ""} className={coverAspectClass} />
        </div>
      ) : null}

      <div
        ref={proseRef}
        className="prose max-w-none minimal-prose"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
