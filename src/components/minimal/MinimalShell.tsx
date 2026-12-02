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
const WECHAT_QR_SRC = "/qrcode.jpg";
const THEME_STORAGE_KEY = "zuozizhen-minimal-theme";
/** Locked cover/home card width (centered pages) */
export const MINIMAL_HOME_MAX_WIDTH = "max-w-[460px]";
/** Locked reading width shared by all inner pages (Articles, Projects, About, WeChat, LifeOS, Templates) */
export const MINIMAL_PAGE_MAX_WIDTH = "max-w-[600px]";

function useMinimalTheme() {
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

/** Inline copy-to-clipboard email button with confirmation toast showing the copied address */
export function CopyEmailButton({ label = "邮件" }: { label?: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const showCopiedNotice = () => {
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      showCopiedNotice();
      return;
    } catch {
      // Fall back to execCommand when Clipboard API is unavailable
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = EMAIL_ADDRESS;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (ok) {
        showCopiedNotice();
        return;
      }
    } catch {
      // ignore fallback errors
    }

    window.location.href = `mailto:${EMAIL_ADDRESS}`;
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleCopy()}
        title={`复制邮箱 ${EMAIL_ADDRESS}`}
        className="minimal-link-underline cursor-pointer transition-colors duration-200 hover:text-[var(--m-fg)]"
      >
        {copied ? <span className="text-[var(--m-fg)]">已复制</span> : label}
      </button>

      {copied ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2"
        >
          <div className="animate-minimal-enter flex items-center gap-2 rounded-full border border-[var(--m-border)] bg-[var(--m-surface)] px-3.5 py-2 text-[12px] leading-none whitespace-nowrap text-[var(--m-fg)] shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
            <svg
              viewBox="0 0 12 12"
              className="h-[11px] w-[11px] shrink-0 text-[var(--m-fg)]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2.2 6.3L4.8 8.8L9.8 3.4" />
            </svg>
            <span>已复制</span>
            <span className="font-mono-tech text-[var(--m-fg-2)]">{EMAIL_ADDRESS}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Quiet footer trigger that opens an anchored WeChat Official Account QR popover */
export function WechatQrButton({ label = "公众号" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <span ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="查看微信公众号二维码"
        className={`minimal-link-underline cursor-pointer transition-colors duration-200 hover:text-[var(--m-fg)] ${
          open ? "text-[var(--m-fg)]" : ""
        }`}
      >
        {label}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="微信公众号二维码"
          className="absolute right-0 bottom-full z-40 mb-3 sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
        >
          <div className="animate-minimal-enter w-[184px] rounded-[10px] border border-[var(--m-border)] bg-[var(--m-bg)] p-3 text-center shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
            <div className="inline-block rounded-[6px] border border-[var(--m-border)] bg-white p-1.5">
              <img
                src={WECHAT_QR_SRC}
                alt="左子祯微信公众号二维码"
                className="h-36 w-36 rounded-[3px] object-contain"
              />
            </div>
            <p className="mt-2 text-[11px] leading-[1.4] text-[var(--m-fg-3)]">
              微信扫一扫关注公众号
            </p>
          </div>
        </div>
      ) : null}
    </span>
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
  showProgress = false,
}: {
  children: ReactNode;
  centered?: boolean;
  backTo?: string;
  backLabel?: string;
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
      } else if (e.key === "Escape" && !centered && document.body.dataset.lightboxOpen !== "true") {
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
        className="minimal-root flex min-h-screen flex-col items-center justify-center pt-12 pb-24 sm:pb-28 selection:bg-[var(--m-fg)] selection:text-[var(--m-bg)]"
      >
        <MinimalBackdrop />

        <div className={`relative z-10 w-full px-6 ${MINIMAL_HOME_MAX_WIDTH}`}>
          <main>{children}</main>

          <footer className="mt-14 border-t border-[var(--m-border)] pt-6 text-[12px] leading-none text-[var(--m-fg-3)]">
            <div className="flex items-center justify-between gap-4">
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
                <WechatQrButton />
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <Link
                  to="/en"
                  title="English profile"
                  className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)] transition-colors duration-200 hover:text-[var(--m-fg)]"
                >
                  EN
                </Link>
                <ThemeEclipse theme={theme} onToggle={toggle} />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] text-[var(--m-fg-4)]">
              <span className="font-mono-tech tracking-[0.02em]">© Zizhen Studio</span>
              <Link
                to="/terms"
                className="minimal-link-underline transition-colors duration-200 hover:text-[var(--m-fg)]"
              >
                Terms of Service
              </Link>
            </div>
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
        className={`relative z-10 mx-auto flex min-h-screen w-full flex-col px-6 pt-14 pb-16 sm:pt-20 ${MINIMAL_PAGE_MAX_WIDTH}`}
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

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-[var(--m-border)] pt-6 text-[11.5px] leading-none text-[var(--m-fg-4)]">
          <span className="font-mono-tech tracking-[0.02em]">© Zizhen Studio</span>
          <Link
            to="/terms"
            className="minimal-link-underline transition-colors duration-200 hover:text-[var(--m-fg)]"
          >
            Terms of Service
          </Link>
        </footer>
      </div>
    </div>
  );
}

/**
 * Minimal prose renderer:
 * - Hovering any code block fades in a quiet "复制" button
 * - Clicking any cover or inline image opens a quiet full-viewport lightbox with ←/→ & Esc navigation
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
  const lightboxScrollRef = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<{
    items: Array<{ src: string; alt: string }>;
    index: number;
  } | null>(null);
  const [fitMode, setFitMode] = useState<"width" | "actual">("width");

  const openLightbox = useCallback(
    (targetSrc: string) => {
      const items: Array<{ src: string; alt: string }> = [];
      if (coverSrc) {
        items.push({ src: coverSrc, alt: coverAlt || "" });
      }
      const root = proseRef.current;
      if (root) {
        const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
        for (const img of imgs) {
          const src = img.getAttribute("src") || img.src;
          if (!src) continue;
          items.push({ src, alt: img.alt || "" });
        }
      }
      if (items.length === 0) return;
      const idx = items.findIndex((item) => item.src === targetSrc);
      setFitMode("width");
      setLightbox({ items, index: idx >= 0 ? idx : 0 });
    },
    [coverSrc, coverAlt],
  );

  const activeLightboxIndex = lightbox?.index ?? -1;

  // Reset scroll position when switching lightbox images
  useEffect(() => {
    if (activeLightboxIndex < 0) return;
    lightboxScrollRef.current?.scrollTo({ top: 0, left: 0 });
  }, [activeLightboxIndex, fitMode]);

  // Sync lightbox open state & keyboard navigation (Esc / ArrowLeft / ArrowRight)
  useEffect(() => {
    if (!lightbox) {
      delete document.body.dataset.lightboxOpen;
      return;
    }

    document.body.dataset.lightboxOpen = "true";
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setLightbox(null);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
            : null,
        );
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null,
        );
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      delete document.body.dataset.lightboxOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [lightbox]);

  // Inject quiet hover-only copy buttons into all <pre> blocks & wire click-to-zoom on prose images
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

    const onProseClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== "IMG") return;
      const img = target as HTMLImageElement;
      const src = img.getAttribute("src") || img.src;
      if (!src) return;
      openLightbox(src);
    };

    root.addEventListener("click", onProseClick);
    cleanups.push(() => root.removeEventListener("click", onProseClick));

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [html, openLightbox]);

  const currentItem = lightbox ? lightbox.items[lightbox.index] : null;
  const hasMultiple = lightbox ? lightbox.items.length > 1 : false;

  return (
    <>
      {coverSrc ? (
        <button
          type="button"
          onClick={() => openLightbox(coverSrc)}
          className="mb-10 block w-full cursor-zoom-in overflow-hidden rounded-[6px] border border-[var(--m-border)] bg-[var(--m-surface)] text-left"
          aria-label="点击查看大图"
        >
          <img src={coverSrc} alt={coverAlt || ""} className={coverAspectClass} />
        </button>
      ) : null}

      <div
        ref={proseRef}
        className="prose max-w-none minimal-prose"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {lightbox && currentItem ? (
        <div
          ref={lightboxScrollRef}
          role="dialog"
          aria-modal="true"
          aria-label="查看大图"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 overflow-auto bg-[#0c0c0b]/92 backdrop-blur-sm"
        >
          {/* Top Bar: Counter + Actual/Fit Toggle + Close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed top-4 right-5 left-5 z-20 flex items-center justify-between text-[#f0eee8] pointer-events-none"
          >
            <span className="font-mono-tech pointer-events-auto rounded-full border border-white/12 bg-black/55 px-3 py-1 text-[12px] tracking-[0.04em] text-[#f0eee8]/80 backdrop-blur-md">
              {String(lightbox.index + 1).padStart(2, "0")} /{" "}
              {String(lightbox.items.length).padStart(2, "0")}
            </span>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFitMode((m) => (m === "width" ? "actual" : "width"))}
                className="font-mono-tech cursor-pointer rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] text-[#f0eee8]/85 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
              >
                {fitMode === "width" ? "原图 1:1" : "铺满宽度"}
              </button>
              <a
                href={currentItem.src}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] text-[#f0eee8]/85 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
              >
                新窗口 ↗
              </a>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="关闭大图"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-[15px] text-[#f0eee8]/85 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
              >
                ×
              </button>
            </div>
          </div>

          {/* Prev / Next Controls */}
          {hasMultiple ? (
            <>
              <button
                type="button"
                aria-label="上一张"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((prev) =>
                    prev
                      ? {
                          ...prev,
                          index: (prev.index - 1 + prev.items.length) % prev.items.length,
                        }
                      : null,
                  );
                }}
                className="fixed top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#f0eee8]/85 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-white sm:left-5"
              >
                <HairlineArrow direction="left" className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                aria-label="下一张"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((prev) =>
                    prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null,
                  );
                }}
                className="fixed top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#f0eee8]/85 backdrop-blur-md transition-colors hover:bg-black/80 hover:text-white sm:right-5"
              >
                <HairlineArrow direction="right" className="h-3.5 w-3.5" />
              </button>
            </>
          ) : null}

          {/* Scrollable Edge-to-Edge Width Stage */}
          <div className="flex min-h-full min-w-full py-14">
            <figure
              onClick={(e) => e.stopPropagation()}
              className={
                fitMode === "width"
                  ? "m-auto flex w-full flex-col items-center"
                  : "m-auto flex flex-col items-center px-4"
              }
            >
              <img
                src={currentItem.src}
                alt={currentItem.alt}
                onClick={() => setFitMode((m) => (m === "width" ? "actual" : "width"))}
                className={
                  fitMode === "width"
                    ? "block h-auto w-full cursor-zoom-in shadow-2xl"
                    : "block h-auto w-auto max-w-none cursor-zoom-out shadow-2xl"
                }
              />
              {currentItem.alt ? (
                <figcaption className="mt-3 px-4 text-center text-[12px] text-[#f0eee8]/70">
                  {currentItem.alt}
                </figcaption>
              ) : null}
            </figure>
          </div>
        </div>
      ) : null}
    </>
  );
}
