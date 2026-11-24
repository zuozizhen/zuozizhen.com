"use client";

import { Link, useRouterState } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SOCIAL_LINKS } from "./data";
import { SerratedFooterEdge } from "./PaperPrimitives";
import { getInitialMuted, persistMuted, playTactileSound } from "./tactileAudio";

type DispenserContextValue = {
  serialFormatted: string;
  triggerManualTear: () => void;
};

const DispenserContext = createContext<DispenserContextValue>({
  serialFormatted: "NO.001",
  triggerManualTear: () => {},
});

export function useDispenser() {
  return useContext(DispenserContext);
}

const NAV_KEYS = [
  { to: "/", label: "概览", matchPrefix: false },
  { to: "/project", label: "作品", matchPrefix: true },
  { to: "/blog", label: "文章", matchPrefix: true },
  { to: "/resource", label: "资源", matchPrefix: true },
  { to: "/about", label: "关于", matchPrefix: true },
] as const;

const WHEEL_NOTCHES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export default function DispenserShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [serial, setSerial] = useState(1);
  const [manualSeq, setManualSeq] = useState(0);
  const [spoolDeg, setSpoolDeg] = useState(0);
  const [jogging, setJogging] = useState(false);
  const [feeding, setFeeding] = useState(false);
  const [retracting, setRetracting] = useState(false);
  const [muted, setMuted] = useState(false);

  const prevPathRef = useRef(pathname);
  const feedTimerRef = useRef<number | null>(null);
  const jogTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setMuted(getInitialMuted());
    return () => {
      if (feedTimerRef.current) window.clearTimeout(feedTimerRef.current);
      if (jogTimerRef.current) window.clearTimeout(jogTimerRef.current);
    };
  }, []);

  const flashFeedLed = useCallback(() => {
    setFeeding(true);
    if (feedTimerRef.current) {
      window.clearTimeout(feedTimerRef.current);
    }
    feedTimerRef.current = window.setTimeout(() => {
      setFeeding(false);
    }, 260);
  }, []);

  // Advance serial, step rotary feed wheel & pulse LED when route changes
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (pathname !== "/terminal") {
        setRetracting(false);
        setSerial((n) => n + 1);
        setSpoolDeg((d) => d + 135);
        flashFeedLed();
        playTactileSound("feed");
      }
    }
  }, [pathname, flashFeedLed]);

  // Smooth two-phase Retract (收纸 up into slot) -> Feed-out (吐纸 fresh slip)
  const triggerManualTear = useCallback(() => {
    if (retracting) return;
    playTactileSound("retract");
    setSpoolDeg((d) => d - 120);
    setRetracting(true);
    window.setTimeout(() => {
      setRetracting(false);
      setSerial((n) => n + 1);
      setManualSeq((n) => n + 1);
      setSpoolDeg((d) => d + 210);
      flashFeedLed();
      playTactileSound("feed");
      if (window.scrollY > 40) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 135);
  }, [retracting, flashFeedLed]);

  // Tactile micro-jog when clicking the rotary feed wheel directly (never re-triggers mount animation)
  const stepFeedWheel = () => {
    playTactileSound("tick");
    setSpoolDeg((d) => d + 90);
    flashFeedLed();
    setJogging(true);
    if (jogTimerRef.current) {
      window.clearTimeout(jogTimerRef.current);
    }
    jogTimerRef.current = window.setTimeout(() => {
      setJogging(false);
    }, 120);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    persistMuted(next);
    if (!next) {
      playTactileSound("tick");
    }
  };

  const serialFormatted = `NO.${String(serial).padStart(3, "0")}`;

  const ctxValue = useMemo(
    () => ({ serialFormatted, triggerManualTear }),
    [serialFormatted, triggerManualTear],
  );

  // Full-screen terminal keeps its native dark shell
  if (pathname === "/terminal") {
    return <DispenserContext.Provider value={ctxValue}>{children}</DispenserContext.Provider>;
  }

  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  // Strict 2-width gauge system:
  // - Standard 660px across all 5 main nav tabs, blog posts, and subpages
  // - Wide 840px exclusively for work case study detail pages (/project/$slug)
  const isWideCaseStudy = normalizedPath.startsWith("/project/");
  const carriageMaxWidth = isWideCaseStudy ? "max-w-[840px]" : "max-w-[660px]";

  const isKeyActive = (item: (typeof NAV_KEYS)[number]) => {
    if (item.to === "/") return normalizedPath === "/";
    if (item.to === "/about" && normalizedPath === "/wechat") return true;
    return (
      normalizedPath === item.to || (item.matchPrefix && normalizedPath.startsWith(`${item.to}/`))
    );
  };

  return (
    <DispenserContext.Provider value={ctxValue}>
      <div className="min-h-screen bg-[#F3F2EE] text-[#1A1A18] selection:bg-[#1A1A18] selection:text-white px-4 sm:px-8 pt-8 sm:pt-12 pb-24 flex flex-col justify-between">
        {/* Ceramic Slit Dispenser + Emerging Cotton Archival Slip */}
        <div className={`w-full mx-auto ${carriageMaxWidth}`}>
          {/* ── PHYSICAL CERAMIC DISPENSER HOUSING (DIETER RAMS / BRAUN RESTRAINT) ── */}
          <header className="skeuo-chassis rounded-[24px] px-4 sm:px-6 pt-4 sm:pt-5 pb-0 relative z-10 select-none">
            {/* Top Instrument Fascia: Ceramic Rotary Wheel | Status LED + Sound + Braun Orange Retract/Feed Key */}
            <div className="flex items-center justify-between mb-3.5 px-0.5">
              {/* Left Fascia: Recessed Knurled Ceramic Rotary Feed Wheel */}
              <button
                type="button"
                onPointerDown={stepFeedWheel}
                title="走纸拨轮"
                aria-label="轻拨走纸轮"
                className="w-7 h-7 rounded-full skeuo-well flex items-center justify-center cursor-pointer active:scale-[0.96] transition-transform"
              >
                <span className="w-[21px] h-[21px] rounded-full skeuo-key flex items-center justify-center">
                  <svg
                    viewBox="0 0 22 22"
                    style={{
                      transform: `rotate(${spoolDeg}deg)`,
                      transition: "transform 320ms cubic-bezier(0.2, 0.88, 0.28, 1)",
                    }}
                    className="w-[21px] h-[21px] block origin-center"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    {WHEEL_NOTCHES.map((deg) => (
                      <line
                        key={deg}
                        x1="11"
                        y1="1.6"
                        x2="11"
                        y2="2.9"
                        stroke="#C5C3B9"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                        transform={`rotate(${deg} 11 11)`}
                      />
                    ))}
                    <circle cx="11" cy="11" r="1.45" fill="#A3A198" />
                    <circle cx="11" cy="5.1" r="1.65" fill="#E84E24" />
                  </svg>
                </span>
              </button>

              {/* Right Bezel Hardware Controls: Status LED + Sound Switch + Braun Orange Retract/Feed Key */}
              <div className="flex items-center gap-2">
                {/* Optical Status LED + Serial Counter */}
                <div className="h-7 flex items-center gap-1.5 px-2.5 rounded-full bg-black/[0.035] shadow-[inset_0_1px_1.5px_rgba(0,0,0,0.08),0_1px_0_rgba(255,255,255,0.85)] min-w-[68px] justify-center">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors duration-150 shrink-0 ${
                      feeding
                        ? "bg-[#E84E24] shadow-[0_0_6px_rgba(232,78,36,0.85)]"
                        : "bg-[#2E9E5B] shadow-[0_0_5px_rgba(46,158,91,0.55)]"
                    }`}
                  />
                  <span className="font-mono-tech text-[10.5px] text-[#85837B]">
                    {serialFormatted}
                  </span>
                </div>

                {/* Tactile Micro Sound Toggle */}
                <button
                  type="button"
                  onPointerDown={toggleMute}
                  title={muted ? "开启按键与走纸音效" : "静音按键音效"}
                  aria-label={muted ? "开启音效" : "关闭音效"}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] cursor-pointer ${
                    muted
                      ? "skeuo-well text-[#9C9A92]"
                      : "skeuo-key text-[#5C5A53] hover:text-[#1A1A18]"
                  }`}
                >
                  {muted ? (
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M11 5L6 9H2v6h4l5 4V5z" />
                      <path d="M22 9l-6 6M16 9l6 6" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg
                      className="w-3.5 h-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path d="M11 5L6 9H2v6h4l5 4V5z" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" strokeLinecap="round" />
                    </svg>
                  )}
                </button>

                {/* Braun Signal-Orange Physical Retract & Re-feed Button */}
                <button
                  type="button"
                  onPointerDown={triggerManualTear}
                  title="收纸并重新吐纸打印"
                  aria-label="收纸重印"
                  className="w-7 h-7 rounded-full bg-gradient-to-b from-[#F25E35] to-[#D9421A] text-white flex items-center justify-center shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.48),0_2px_4px_rgba(217,66,26,0.32),0_0_0_1px_rgba(176,46,12,0.52)] active:translate-y-[1.5px] transition-transform duration-75 cursor-pointer"
                >
                  <svg
                    viewBox="0 0 16 16"
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.65"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12.5 6.5A4.8 4.8 0 1 0 13 9.5" />
                    <path d="M12.8 3.6v3.1H9.7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Recessed Keybed Well with 5 Concave Tactile Route Keys */}
            <nav
              aria-label="主导航按键"
              className="skeuo-well rounded-[14px] p-1.5 grid grid-cols-5 gap-1.5"
            >
              {NAV_KEYS.map((item) => {
                const active = isKeyActive(item);
                const exactSamePage = normalizedPath === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onPointerDown={() => {
                      if (!exactSamePage) {
                        playTactileSound("switch");
                      }
                    }}
                    onClick={(e) => {
                      if (exactSamePage) {
                        e.preventDefault();
                        triggerManualTear();
                      }
                    }}
                    className={`skeuo-key rounded-[9.5px] py-2 sm:py-2.5 text-[12.5px] sm:text-[13px] flex items-center justify-center gap-1.5 cursor-pointer ${
                      active
                        ? "skeuo-key-pressed font-medium text-[#181816]"
                        : "text-[#6E6C64] hover:text-[#181816]"
                    }`}
                  >
                    {active ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E84E24] shadow-[0_0_4px_rgba(232,78,36,0.55)]" />
                    ) : null}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Warm Recessed Ceramic Paper Exit Mouth (Flush at Bottom Edge) */}
            <div
              aria-hidden="true"
              className="mt-3.5 mx-1 sm:mx-1.5 h-[11px] rounded-t-[6px] bg-[#DFDDD5] shadow-[inset_0_2px_3.5px_rgba(0,0,0,0.11),inset_0_0_0_1px_rgba(0,0,0,0.055),0_-1px_0_rgba(255,255,255,0.78)]"
            />
          </header>

          {/* ── EMERGING HEAVY COTTON ARCHIVAL SLIP (CLIPPED CLEANLY AT THE MOUTH CEILING) ── */}
          <div className="px-6 sm:px-8 -mt-[7px] relative z-20 overflow-clip pt-0 pb-8">
            <div key={`${normalizedPath}-${manualSeq}`} className="animate-paper-emerge">
              <article
                className={`origin-top transition-[transform,opacity] duration-150 ease-out ${
                  retracting ? "-translate-y-9 opacity-0" : jogging ? "translate-y-[3px]" : ""
                }`}
              >
                {children}
                <SerratedFooterEdge onTear={triggerManualTear} />
              </article>
            </div>
          </div>
        </div>

        {/* Whisper-Quiet Ambient Gallery Floor Colophon */}
        <footer
          className={`w-full mx-auto mt-10 px-6 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-[#9A988F] ${carriageMaxWidth}`}
        >
          <span>© {new Date().getFullYear()} 左子祯</span>
          <div className="flex items-center gap-4">
            <a
              href="/terminal"
              onPointerDown={() => playTactileSound("soft")}
              className="hover:text-[#1A1A18] transition-colors inline-flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E9E5B]/80" />
              <span>AI 分身终端</span>
            </a>
            {SOCIAL_LINKS.slice(0, 3).map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#1A1A18] transition-colors"
              >
                {link.short}
              </a>
            ))}
          </div>
        </footer>
      </div>
    </DispenserContext.Provider>
  );
}
