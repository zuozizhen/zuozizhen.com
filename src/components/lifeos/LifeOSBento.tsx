"use client";

const AGENT_STATUS_ITEMS = [
  { name: "点子王", cadence: "08:30", active: true },
  { name: "复盘官", cadence: "09:00", active: true },
  { name: "每日简报", cadence: "09:30", active: true },
  { name: "总管家", cadence: "10:00", active: true },
  { name: "优化官", cadence: "10:00", active: true },
  { name: "投研员", cadence: "22:30", active: true },
  { name: "主笔", cadence: "按需", active: false },
] as const;

const CASHFLOW_SEGMENTS = [
  { label: "储蓄与投资", share: 64, amount: "¥31,200", opacity: 1 },
  { label: "固定与订阅", share: 21, amount: "¥10,240", opacity: 0.45 },
  { label: "生活弹性", share: 15, amount: "¥7,310", opacity: 0.18 },
] as const;

const MONTHLY_BARS = [
  { month: "07", height: 54 },
  { month: "08", height: 62 },
  { month: "09", height: 58 },
  { month: "10", height: 74 },
  { month: "11", height: 86 },
] as const;

/** B4 monochrome geometric Bento mark — adapts cleanly to both Warm Paper & Matte Charcoal */
export function LifeOSBentoLogo({ className = "h-5 w-5" }: { className?: string }) {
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
      <rect x="4.5" y="4.5" width="11" height="11" rx="2.5" fill="currentColor" />
      <rect x="17.5" y="4.5" width="6" height="6" rx="2" fill="currentColor" fillOpacity="0.42" />
      <rect x="17.5" y="12.5" width="6" height="11" rx="2" fill="currentColor" fillOpacity="0.22" />
      <rect x="4.5" y="17.5" width="11" height="6" rx="2" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

/** Quiet monochrome editorial preview of the local-first LifeOS workspace */
export function LifeOSPreview({ className = "" }: { className?: string }) {
  return (
    <div
      className={`w-full rounded-[10px] border border-[var(--m-border)] bg-[var(--m-surface)] p-3.5 text-[var(--m-fg)] sm:p-4 ${className}`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--m-border)] pb-3">
        <div className="flex items-center gap-2.5">
          <LifeOSBentoLogo className="h-6 w-6 text-[var(--m-fg)]" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[13.5px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
                LifeOS
              </span>
              <span className="font-mono-tech rounded-[4px] border border-[var(--m-border)] bg-[var(--m-bg)] px-1.5 py-0.5 text-[10px] text-[var(--m-fg-3)]">
                ~/LifeOS
              </span>
            </div>
            <p className="mt-0.5 text-[11px] leading-tight text-[var(--m-fg-3)]">
              Local-First · Markdown / CSV
            </p>
          </div>
        </div>

        <div className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[var(--m-border)] bg-[var(--m-bg)] px-2.5 py-1 text-[10.5px] text-[var(--m-fg-2)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-600/85" />
          <span>24h 在线</span>
        </div>
      </div>

      {/* Middle Bento Grid: Net Worth / FIRE + Cashflow Ratio */}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {/* Net Worth & FIRE Progress */}
        <div className="rounded-[8px] border border-[var(--m-border)] bg-[var(--m-bg)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--m-fg-3)]">全口径净资产</span>
            <span className="font-mono-tech rounded-[4px] bg-[var(--m-surface)] px-1.5 py-0.5 text-[10.5px] text-[var(--m-fg-2)]">
              +2.4%
            </span>
          </div>

          <p className="font-mono-tech mt-2 text-[20px] font-medium tracking-[-0.03em] text-[var(--m-fg)]">
            ¥1,284,600
          </p>

          <div className="mt-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[var(--m-fg-3)]">FIRE 自由进度</span>
              <span className="font-mono-tech font-medium text-[var(--m-fg)]">64.2%</span>
            </div>
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-[var(--m-surface)]">
              <div className="h-full rounded-full bg-[var(--m-fg)]" style={{ width: "64.2%" }} />
            </div>
            <p className="font-mono-tech text-[10px] text-[var(--m-fg-4)]">
              目标 ¥2,000,000 · 距离 3.8 年
            </p>
          </div>
        </div>

        {/* Monthly Cashflow Ratio + 5-Month Spark Bars */}
        <div className="rounded-[8px] border border-[var(--m-border)] bg-[var(--m-bg)] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--m-fg-3)]">月度收支占比</span>
            <span className="font-mono-tech text-[11px] font-medium text-[var(--m-fg)]">
              储蓄率 64%
            </span>
          </div>

          {/* Segmented Bar */}
          <div className="mt-2.5 flex h-[6px] w-full gap-0.5 overflow-hidden rounded-full">
            {CASHFLOW_SEGMENTS.map((seg) => (
              <div
                key={seg.label}
                className="h-full rounded-full bg-[var(--m-fg)]"
                style={{ width: `${seg.share}%`, opacity: seg.opacity }}
                title={`${seg.label} ${seg.share}%`}
              />
            ))}
          </div>

          {/* Legend */}
          <div className="mt-2.5 space-y-1">
            {CASHFLOW_SEGMENTS.map((seg) => (
              <div key={seg.label} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-[var(--m-fg-2)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[var(--m-fg)]"
                    style={{ opacity: seg.opacity }}
                  />
                  <span>{seg.label}</span>
                </span>
                <span className="font-mono-tech text-[var(--m-fg-2)]">{seg.amount}</span>
              </div>
            ))}
          </div>

          {/* 5-Month Mini Spark Bars */}
          <div className="mt-2.5 flex items-end justify-between gap-1.5 border-t border-[var(--m-border-subtle)] pt-2">
            {MONTHLY_BARS.map((bar) => (
              <div key={bar.month} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-6 w-full items-end rounded-[3px] bg-[var(--m-surface)] p-0.5">
                  <div
                    className="w-full rounded-[2px] bg-[var(--m-fg)]"
                    style={{
                      height: `${bar.height}%`,
                      opacity: bar.month === "11" ? 1 : 0.32,
                    }}
                  />
                </div>
                <span className="font-mono-tech text-[9.5px] text-[var(--m-fg-4)]">
                  {bar.month}M
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Module: 7 AI Staff 24h Schedule Status */}
      <div className="mt-2.5 rounded-[8px] border border-[var(--m-border)] bg-[var(--m-bg)] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[var(--m-fg-3)]">
            7 位 24h AI 幕僚 · 晨报与巡检状态
          </span>
          <span className="font-mono-tech text-[10.5px] text-[var(--m-fg-2)]">6/7 自动调度</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {AGENT_STATUS_ITEMS.map((agent) => (
            <div
              key={agent.name}
              className="flex items-center justify-between gap-1.5 rounded-[6px] border border-[var(--m-border-subtle)] bg-[var(--m-surface)]/70 px-2 py-1.5"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    agent.active ? "bg-emerald-600/85" : "bg-[var(--m-fg-4)]"
                  }`}
                />
                <span className="truncate text-[11px] text-[var(--m-fg)]">{agent.name}</span>
              </div>
              <span className="font-mono-tech shrink-0 text-[10px] text-[var(--m-fg-4)]">
                {agent.cadence}
              </span>
            </div>
          ))}

          {/* 8th tile: P2P Sync indicator */}
          <div className="flex items-center justify-between gap-1.5 rounded-[6px] border border-dashed border-[var(--m-border)] px-2 py-1.5 text-[var(--m-fg-3)]">
            <span className="truncate text-[11px]">VPS ↔ Mac</span>
            <span className="font-mono-tech shrink-0 text-[10px]">0 云端</span>
          </div>
        </div>
      </div>
    </div>
  );
}
