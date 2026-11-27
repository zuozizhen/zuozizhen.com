import { Link, createFileRoute } from "@tanstack/react-router";
import { LifeOSBentoLogo, LifeOSPreview } from "@/components/lifeos/LifeOSBento";
import { CopyEmailButton, HairlineArrow, MinimalPage } from "@/components/minimal/MinimalShell";

export const Route = createFileRoute("/lifeos")({
  head: () => ({
    meta: [
      { title: "LifeOS | 左子祯" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content:
          "纯本地优先的个人生活与思考 AI 操作系统：把财务、日记、长期记忆与 7 位 24h AI 幕僚收进一个完全由你掌控的本地文件夹。",
      },
    ],
  }),
  component: LifeOSPage,
});

const PILLARS = [
  {
    index: "01",
    title: "本地优先 Markdown / CSV 单一真相源",
    subtitle: "你拥有每一个字节，永不被 SaaS 锁死",
    description:
      "财务账本用 CSV、日记与思考用 Markdown、AI 长期记忆与人设卡用纯文本。任何编辑器都能直接打开，Git 完整追溯每一次变更，并自动留存本地快照。",
    highlights: [
      "data/finance/*.csv 单一真相源",
      "memory/ 长期记忆可审计可回滚",
      "零数据库黑盒 · 零供应商锁定",
    ],
  },
  {
    index: "02",
    title: "资产 / 收支 / FIRE 全交互看板",
    subtitle: "纯平零噪点，只看真正影响决策的数字",
    description:
      "一条命令完成 CSV Rollup 与账本一致性校验，自动生成全口径净资产曲线、月度收支占比、固定订阅清单与 FIRE 自由进度条，等宽数字精准对齐。",
    highlights: [
      "全口径净资产与储蓄率追踪",
      "FIRE 自由进度与现金流压力测试",
      "只读券商对账 · 严禁资金操作",
    ],
  },
  {
    index: "03",
    title: "7 位 24h 常驻 AI 幕僚体系",
    subtitle: "把信息蒸馏与重复判断交给固定节奏的幕僚",
    description:
      "点子王、复盘官、每日简报、总管家、优化官、投研员与主笔各司其职，按日与按周自动运转，产出结构化简报并沉淀到你的本地归档目录。",
    highlights: [
      "7 套可定制人设卡与独立长期记忆",
      "每日 08:30–22:30 分段自动调度",
      "晨报汇总直达，不被信息流反噬",
    ],
  },
  {
    index: "04",
    title: "VPS ↔ Mac 点对点零云端私有同步",
    subtitle: "绝不经过第三方云端与公共代码仓库",
    description:
      "本机 Mac 专注创作、日记与实时预览，个人私有 VPS 负责 7 位角色 24h 自动化采集与整理，通过私有 Git 裸仓点对点同步，隐私资产与密钥严格隔离。",
    highlights: [
      "私有 VPS 裸仓点对点同步",
      "隐私照片 / 密钥 / 缓存严格隔离不入库",
      "Mac 与 VPS 双端写入分工清晰",
    ],
  },
] as const;

const AI_STAFF = [
  {
    role: "点子王",
    schedule: "工作日 08:30",
    output: "灵感采集、小工具想法与实验提案",
    path: "roles/idea-king.md",
  },
  {
    role: "复盘官",
    schedule: "每周一 09:00",
    output: "个人节奏、目标推进与周度复盘",
    path: "roles/review-officer.md",
  },
  {
    role: "每日简报",
    schedule: "每日 09:30",
    output: "高信噪比技术与阅读信息蒸馏",
    path: "roles/daily-briefing.md",
  },
  {
    role: "总管家",
    schedule: "每日 10:00",
    output: "综合晨报与今日优先级编排",
    path: "roles/secretary.md",
  },
  {
    role: "优化官",
    schedule: "每日 10:00",
    output: "LifeOS 架构巡检与体验打磨",
    path: "roles/lifeos-optimizer.md",
  },
  {
    role: "投研员",
    schedule: "每日 22:30",
    output: "持仓复盘与只读账本核对",
    path: "roles/investment-research.md",
  },
  {
    role: "主笔",
    schedule: "按需触发",
    output: "选题拆解与长文初稿沉淀",
    path: "roles/writer.md",
  },
] as const;

const EDITIONS = [
  {
    id: "core",
    name: "Core · 开源骨架",
    note: "适合习惯亲手搭建的探索者",
    price: "免费",
    features: [
      "LifeOS Core 本地引擎与标准目录结构",
      "Markdown 日记 / 笔记与 CSV 财务账本模板",
      "本地 Web 看板与页面热加载契约",
      "CLI 账本 Rollup、Verify 校验与自动快照",
      "100% 离线本地运行",
    ],
  },
  {
    id: "pro",
    name: "Pro · 完整幕僚套件",
    note: "开箱即用的 24h 个人生活与思考系统",
    price: "内测预约中",
    features: [
      "包含 Core 全部本地骨架能力",
      "7 位 24h 常驻 AI 幕僚人设卡与记忆模板",
      "VPS ↔ Mac 点对点零云端同步与调度脚本",
      "全口径资产 / 订阅 / FIRE 深度看板与只读对账",
      "个人工作流实践笔记与持续迭代更新",
    ],
  },
] as const;

function LifeOSPage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯" showProgress>
      {/* Hero Header */}
      <header className="animate-minimal-enter">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2">
            <LifeOSBentoLogo className="h-[18px] w-[18px] text-[var(--m-fg)]" />
            <span className="text-[14px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
              LifeOS
            </span>
          </div>
          <span className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)]">
            LAB 01 · LOCAL-FIRST
          </span>
        </div>

        <h1 className="mt-5 text-[22px] font-medium leading-[1.35] tracking-[-0.025em] text-[var(--m-fg)] sm:text-[25px]">
          把个人生活与思考，收进一个本地文件夹。
        </h1>

        <p className="mt-3.5 text-[14.5px] leading-[1.9] text-[var(--m-fg-2)]">
          LifeOS 是一个纯本地优先的个人生活与思考 AI 操作系统。财务 CSV、日记笔记、长期记忆与 7 位
          24h 常驻 AI 幕僚全部运行在你完全掌控的目录里——不上传第三方云端，不向 SaaS 交出数据主权。
        </p>

        {/* Quiet Fact Strip */}
        <div className="mt-7 grid grid-cols-3 gap-4 border-y border-[var(--m-border)] py-4">
          <div>
            <p className="font-mono-tech text-[14px] font-medium text-[var(--m-fg)]">100%</p>
            <p className="mt-0.5 text-[12px] text-[var(--m-fg-3)]">本地纯文本存储</p>
          </div>
          <div>
            <p className="font-mono-tech text-[14px] font-medium text-[var(--m-fg)]">7 × 24h</p>
            <p className="mt-0.5 text-[12px] text-[var(--m-fg-3)]">常驻 AI 幕僚调度</p>
          </div>
          <div>
            <p className="font-mono-tech text-[14px] font-medium text-[var(--m-fg)]">0 云端</p>
            <p className="mt-0.5 text-[12px] text-[var(--m-fg-3)]">VPS ↔ Mac 点对点</p>
          </div>
        </div>
      </header>

      {/* Monochrome Live Workspace Preview */}
      <section
        className="animate-minimal-enter mt-8"
        style={{ animationDelay: "50ms" }}
        aria-label="LifeOS 本地工作台预览"
      >
        <LifeOSPreview />
      </section>

      {/* 4 Core Pillars */}
      <section className="animate-minimal-enter mt-16" style={{ animationDelay: "80ms" }}>
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-[12px] tracking-[0.02em] text-[var(--m-fg-3)]">四大核心支柱</h2>
          <span className="font-mono-tech text-[11px] text-[var(--m-fg-4)]">ARCHITECTURE</span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="flex flex-col justify-between rounded-[8px] border border-[var(--m-border)] bg-[var(--m-surface)]/55 p-4.5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[14.5px] font-medium tracking-[-0.015em] text-[var(--m-fg)]">
                    {pillar.title}
                  </h3>
                  <span className="font-mono-tech shrink-0 text-[11px] text-[var(--m-fg-4)]">
                    {pillar.index}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[var(--m-fg-3)]">{pillar.subtitle}</p>
                <p className="mt-3 text-[13px] leading-[1.8] text-[var(--m-fg-2)]">
                  {pillar.description}
                </p>
              </div>

              <ul className="mt-4 space-y-1.5 border-t border-[var(--m-border-subtle)] pt-3">
                {pillar.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-[12px] text-[var(--m-fg-2)]"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-[var(--m-fg-3)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 7 AI Staff Roster */}
      <section className="animate-minimal-enter mt-16" style={{ animationDelay: "110ms" }}>
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[12px] tracking-[0.02em] text-[var(--m-fg-3)]">7 位常驻 AI 幕僚</h2>
          <span className="font-mono-tech text-[11px] text-[var(--m-fg-4)]">
            data/archive/agent-reports/
          </span>
        </div>

        <div className="divide-y divide-[var(--m-border)] border-y border-[var(--m-border)]">
          {AI_STAFF.map((member) => (
            <div
              key={member.role}
              className="grid items-baseline gap-1.5 py-3 sm:grid-cols-[88px_108px_1fr_auto] sm:gap-4"
            >
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600/80" />
                <span className="text-[13.5px] font-medium text-[var(--m-fg)]">{member.role}</span>
              </div>
              <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">
                {member.schedule}
              </span>
              <p className="text-[13px] text-[var(--m-fg-2)]">{member.output}</p>
              <span className="font-mono-tech hidden text-[11px] text-[var(--m-fg-4)] sm:inline">
                {member.path}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Editions & Contact */}
      <section className="animate-minimal-enter mt-16" style={{ animationDelay: "140ms" }}>
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-[12px] tracking-[0.02em] text-[var(--m-fg-3)]">形态与进展</h2>
          <span className="font-mono-tech text-[11px] text-[var(--m-fg-4)]">INCUBATING</span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {EDITIONS.map((edition) => (
            <div
              key={edition.id}
              className="flex flex-col justify-between rounded-[8px] border border-[var(--m-border)] bg-[var(--m-surface)]/45 p-5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[14.5px] font-medium text-[var(--m-fg)]">{edition.name}</h3>
                  <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-3)]">
                    {edition.price}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-[var(--m-fg-3)]">{edition.note}</p>

                <ul className="mt-4 space-y-2 border-t border-[var(--m-border-subtle)] pt-4">
                  {edition.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-[13px] leading-[1.65] text-[var(--m-fg-2)]"
                    >
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--m-fg-3)]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Quiet Contact Footer */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--m-border)] pt-6 text-[13px] text-[var(--m-fg-3)]">
          <p className="text-[13px] text-[var(--m-fg-2)]">
            LifeOS 正在日常真实运行与持续迭代中，欢迎来信交流或预约早期体验。
          </p>
          <div className="flex items-center gap-4 text-[12.5px] text-[var(--m-fg-3)]">
            <CopyEmailButton label="复制邮箱" />
            <Link
              to="/wechat"
              className="group inline-flex items-center gap-1 text-[var(--m-fg)] transition-opacity hover:opacity-75"
            >
              <span>微信公众号</span>
              <HairlineArrow
                direction="right"
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    </MinimalPage>
  );
}
