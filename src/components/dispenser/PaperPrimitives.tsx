"use client";

import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AI_QUICK_PROMPTS, SOCIAL_LINKS } from "./data";
import { playTactileSound } from "./tactileAudio";
import { useSubscribe } from "./useSubscribe";

/**
 * Contiguous cotton archival paper band (`#FAF9F5`).
 * When `isFirst` is true, renders the top slot-lip occlusion shadow cast by the dispenser slit.
 */
export function SlipBand({
  children,
  isFirst = false,
  className = "",
}: {
  children: React.ReactNode;
  isFirst?: boolean;
  className?: string;
}) {
  return (
    <div className="relative [clip-path:inset(0_-48px_0_-48px)]">
      {/* Matched side elevation shadow (extended ±40px vertically so Gaussian blur is 100% uniform to the seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-10 -bottom-10 paper-band-shadow"
      />
      <div
        className={`paper-cotton-surface relative border-x border-[#181814]/[0.09] ${
          isFirst ? "pt-6 sm:pt-7" : "pt-6 sm:pt-7"
        } pb-6 sm:pb-7 px-6 sm:px-9 ${className}`}
      >
        {isFirst ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-3.5 bg-gradient-to-b from-black/[0.06] via-black/[0.018] to-transparent"
          />
        ) : null}
        {children}
      </div>
    </div>
  );
}

/**
 * True die-cut ticket perforation divider with semicircular cutouts on both edges
 * where the physical drop-shadow genuinely curves into and casts inside the round cutouts.
 */
export function PerforationRule({ label }: { label?: string }) {
  return (
    <div
      aria-hidden={!label}
      className="h-[22px] w-full flex items-center px-5 sm:px-7 select-none relative [clip-path:inset(0_-48px_0_-48px)]"
    >
      {/* Alpha-masked notched cotton fill + physical drop-shadow casting directly into both semicircular holes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-10 -bottom-10 perforation-notched-fill paper-cutout-shadow"
      />

      {/* Left Concentric Semicircular Rim */}
      <svg
        viewBox="0 0 9 22"
        className="pointer-events-none absolute left-0 top-0 w-[9px] h-[22px] block z-[1]"
        aria-hidden="true"
      >
        <path
          d="M 0.5 0 V 4.5 A 6.5 6.5 0 0 1 0.5 17.5 V 22"
          fill="none"
          stroke="rgba(24,24,20,0.09)"
          strokeWidth="1"
        />
      </svg>

      {/* Center Micro-Perforation Line */}
      <div className="w-full border-t border-dashed border-[#1E1E1C]/[0.13] relative z-[1] flex items-center justify-center">
        {label ? (
          <span className="bg-[#FAF9F5] px-2.5 text-[10.5px] font-mono-tech tracking-[0.08em] text-[#9C9A91] -mt-px">
            {label}
          </span>
        ) : null}
      </div>

      {/* Right Concentric Semicircular Rim */}
      <svg
        viewBox="0 0 9 22"
        className="pointer-events-none absolute right-0 top-0 w-[9px] h-[22px] block z-[1]"
        aria-hidden="true"
      >
        <path
          d="M 8.5 0 V 4.5 A 6.5 6.5 0 0 0 8.5 17.5 V 22"
          fill="none"
          stroke="rgba(24,24,20,0.09)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

/**
 * Precision 44-tooth serrated tear-off edge at the bottom of every cotton slip,
 * with matched physical drop-shadow across every serrated tooth.
 */
export function SerratedFooterEdge({ onTear }: { onTear?: () => void }) {
  const teethCount = 44;
  const step = 800 / teethCount;
  const polyPts: string[] = ["0,0", "800,0"];
  const edgePts: string[] = ["0.5,40", "0.5,42"];

  for (let i = teethCount; i >= 0; i--) {
    const x = Number((i * step).toFixed(2));
    polyPts.push(`${x},42`);
    if (i > 0) {
      const midX = Number(((i - 0.5) * step).toFixed(2));
      polyPts.push(`${midX},51`);
    }
  }

  for (let i = 0; i <= teethCount; i++) {
    const x = Number((i === 0 ? 0.5 : i === teethCount ? 799.5 : i * step).toFixed(2));
    edgePts.push(`${x},42`);
    if (i < teethCount) {
      const midX = Number(((i + 0.5) * step).toFixed(2));
      edgePts.push(`${midX},51`);
    }
  }
  edgePts.push("799.5,40");

  return (
    <div className="relative group">
      <div className="h-[12px] relative [clip-path:inset(0_-48px_-48px_-48px)]">
        <svg
          viewBox="0 0 800 52"
          preserveAspectRatio="none"
          className="w-full h-[52px] -mt-[40px] block text-[#FAF9F5] paper-cutout-shadow"
          aria-hidden="true"
        >
          <polygon fill="currentColor" points={polyPts.join(" ")} />
          <polyline
            fill="none"
            stroke="rgba(24,24,20,0.09)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            points={edgePts.join(" ")}
          />
        </svg>
      </div>
      {onTear ? (
        <button
          type="button"
          onPointerDown={onTear}
          title="点击撕下当前凭条并重新走纸"
          className="w-full py-2 text-center text-[11px] text-[#9E9C93] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer select-none"
        >
          ✂ 点击锯齿撕下凭条重印
        </button>
      ) : null}
    </div>
  );
}

/**
 * Standardized top header inside a printed slip, with optional back breadcrumb and serial stamp.
 */
export function SlipMetaHeader({
  title,
  subtitle,
  serialFormatted,
  backTo,
  backLabel,
  rightSlot,
}: {
  title: string;
  subtitle?: string;
  serialFormatted: string;
  backTo?: "/project" | "/blog" | "/";
  backLabel?: string;
  rightSlot?: React.ReactNode;
}) {
  const today = "2026.11";

  return (
    <header className="space-y-3">
      <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#9A988F]">
        {backTo ? (
          <Link
            to={backTo}
            onPointerDown={() => playTactileSound("soft")}
            className="inline-flex items-center gap-1.5 text-[#6E6C64] hover:text-[#1A1A18] transition-colors"
          >
            <span>←</span>
            <span>{backLabel ?? "返回"}</span>
          </Link>
        ) : (
          <span>ZUOZIZHEN.COM</span>
        )}

        <div className="flex items-center gap-2.5">
          <span>{today}</span>
          <span className="text-black/20">/</span>
          <span>{serialFormatted}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-0.5">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-[#181816] leading-snug">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-[13px] text-[#78766E] mt-1 leading-relaxed">{subtitle}</p>
          ) : null}
        </div>
        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>
    </header>
  );
}

/**
 * Detachable bottom stub combining AI Twin telegraph + 《堆栈 Stack》 newsletter + WeChat QR stamp.
 */
export function SlipContactStub({
  showAiTelegraph = true,
  compact = false,
}: {
  showAiTelegraph?: boolean;
  compact?: boolean;
}) {
  const [aiQuery, setAiQuery] = useState("");
  const { email, setEmail, error, serverError, submitting, subscribed, submitForm } =
    useSubscribe();

  const handleAskTwin = (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiQuery.trim();
    if (!q) return;
    playTactileSound("switch");
    window.location.href = `/terminal?q=${encodeURIComponent(q)}`;
  };

  const launchPrompt = (q: string) => {
    playTactileSound("switch");
    window.location.href = `/terminal?q=${encodeURIComponent(q)}`;
  };

  return (
    <div className="space-y-6">
      {showAiTelegraph ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-medium text-[#222220] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2E9E5B]" />
              <span>向我的 AI 分身发报提问</span>
            </span>
            <a
              href="/terminal"
              onClick={() => playTactileSound("soft")}
              className="text-[11.5px] font-mono-tech text-[#8A8880] hover:text-[#1A1A18] transition-colors"
            >
              进入完整终端 ↗
            </a>
          </div>

          <form onSubmit={handleAskTwin} className="flex gap-2">
            <input
              type="text"
              placeholder="聊聊经历、项目、想法或任何感兴趣的话题…"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              className="flex-1 rounded-[9px] bg-[#EFECE5] px-3.5 py-2 text-[13px] text-[#1A1A18] placeholder:text-[#98968E] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.07),0_1px_0_#fff] outline-none focus:ring-1 focus:ring-black/20"
            />
            <button
              type="submit"
              className="skeuo-key rounded-[9px] px-4 py-2 text-[12.5px] font-medium text-[#1A1A18] cursor-pointer shrink-0"
            >
              发报 →
            </button>
          </form>

          {!compact ? (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {AI_QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => launchPrompt(prompt)}
                  className="text-[11.5px] text-[#75736B] hover:text-[#1A1A18] bg-black/[0.038] hover:bg-black/[0.07] rounded-full px-2.5 py-1 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        className={`grid grid-cols-1 sm:grid-cols-[1fr_92px] gap-5 items-center ${
          showAiTelegraph ? "pt-5 border-t border-dashed border-black/[0.1]" : ""
        }`}
      >
        <div className="space-y-2.5">
          <div>
            <div className="text-[13px] font-medium text-[#1E1E1C]">订阅《堆栈 Stack》个人通信</div>
            <p className="text-[12px] text-[#7D7B73] mt-0.5">
              不定期寄出关于新项目、阅读与日常思考的书信，亦可查阅{" "}
              <a
                href="https://zuozizhen.substack.com/archive"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#1A1A18]"
              >
                往期归档
              </a>
              。
            </p>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-[8px] border border-[#2E9E5B]/35 bg-[#2E9E5B]/[0.07] px-3.5 py-2 text-[12.5px] text-[#1F6F40]">
              <span>✓</span>
              <span>已印入订阅名录，感谢来信</span>
            </div>
          ) : (
            <form onSubmit={submitForm} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-[9px] bg-[#EFECE5] px-3.5 py-2 text-[13px] text-[#1A1A18] placeholder:text-[#98968E] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.07),0_1px_0_#fff] outline-none focus:ring-1 focus:ring-black/20"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-[9px] bg-[#1C1C1A] hover:bg-black text-white px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer shrink-0"
              >
                {submitting ? "印制中…" : "订阅"}
              </button>
            </form>
          )}

          {error ? <p className="text-[11.5px] text-[#C93B25]">请输入有效的邮箱地址</p> : null}
          {serverError ? <p className="text-[11.5px] text-[#C93B25]">{serverError}</p> : null}

          <div className="flex flex-wrap items-center gap-4 pt-1 text-[12px] text-[#78766E]">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="hover:text-[#1A1A18] underline decoration-black/20 hover:decoration-black underline-offset-4 transition-colors"
              >
                {s.short}
              </a>
            ))}
          </div>
        </div>

        {/* Scannable WeChat Stamp */}
        <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
          <div className="p-1.5 rounded-[8px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.07)] shrink-0">
            <div className="qr w-[76px] h-[76px] rounded-[4px]" title="微信扫码关注公众号" />
          </div>
          <span className="text-[10.5px] font-mono-tech text-[#8E8C84]">微信扫码</span>
        </div>
      </div>
    </div>
  );
}
