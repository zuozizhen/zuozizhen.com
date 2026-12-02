import { Link, createFileRoute } from "@tanstack/react-router";
import {
  CopyEmailButton,
  HairlineArrow,
  MinimalPage,
  MinimalSlotMeta,
  MinimalSpringList,
} from "@/components/minimal/MinimalShell";
import { SITE_URL, buildPageHead } from "@/lib/seo";

const EN_EXPERIENCE = [
  {
    period: "2024",
    org: "Creatie",
    role: "Head of Design Center",
    detail: "Led brand identity and product experience for an AI-native design tool.",
  },
  {
    period: "2019 — 2023",
    org: "MasterGo",
    role: "Head of Product Design (Employee #1)",
    detail: "Built the collaborative design platform, design system, and brand from 0 to 1.",
  },
  {
    period: "2018 — Present",
    org: "Independent Projects",
    role: "Founder",
    detail: "Building FigmaChina, NotionChina, minimalist templates, and AI-powered tools.",
  },
  {
    period: "2018",
    org: "Smartisan",
    role: "Smartisan OS",
    detail: "Contributed to system UI and cross-team shared component guidelines.",
  },
  {
    period: "2017",
    org: "CacheMoment",
    role: "Early Member",
    detail: "Designed the cloud console product architecture and web experience.",
  },
] as const;

const EN_PROJECTS = [
  {
    name: "FigmaChina",
    meta: "Community",
    href: "https://figmachina.com",
  },
  {
    name: "NotionChina",
    meta: "Community",
    href: "https://notionchina.co",
  },
  {
    name: "Minimalist Resume Template",
    meta: "Figma",
    href: "https://www.figma.com/community/file/1168586494975384707/minimal-resume-template",
  },
  {
    name: "Minimalist Resume Template",
    meta: "Notion",
    href: "https://www.notion.com/zh-cn/templates/zuozizhen-minimalist-resume",
  },
] as const;

const EN_SOCIALS = [
  { label: "X / Twitter", href: "https://twitter.com/zuozizhen" },
  { label: "GitHub", href: "https://github.com/zuozizhen" },
  { label: "Substack", href: "https://zuozizhen.substack.com" },
] as const;

export const Route = createFileRoute("/en")({
  head: () =>
    buildPageHead({
      title: "Zizhen Zuo — Product Designer & Independent Builder",
      description:
        "Zizhen Zuo is a product designer and independent builder. Former Head of Design Center at Creatie and Founding Head of Product Design at MasterGo.",
      path: "/en",
      locale: "en_US",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Zizhen Zuo",
        alternateName: "左子祯",
        url: `${SITE_URL}/en`,
        email: "mailto:zuozizhen@gmail.com",
        jobTitle: "Product Designer & Independent Builder",
        sameAs: [
          "https://twitter.com/zuozizhen",
          "https://github.com/zuozizhen",
          "https://zuozizhen.substack.com",
        ],
      },
    }),
  component: EnglishProfilePage,
});

function EnglishProfilePage() {
  return (
    <MinimalPage backTo="/" backLabel="中文">
      <div lang="en">
        <header className="animate-minimal-enter">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">
              Zizhen Zuo
              <span className="ml-2 text-[13.5px] font-normal text-[var(--m-fg-3)]">左子祯</span>
            </h1>
            <span className="font-mono-tech text-[11px] tracking-[0.04em] text-[var(--m-fg-4)]">
              BEIJING · UTC+8
            </span>
          </div>

          <p className="mt-4 text-[14.5px] leading-[1.85] text-[var(--m-fg-2)]">
            Product designer and independent builder crafting software tools, AI workflows, and
            minimal digital products. Previously Head of Design Center at Creatie, Founding Head of
            Product Design (Employee #1) at MasterGo, and designer at ByteDance and Smartisan.
          </p>
        </header>

        <section className="animate-minimal-enter mt-12" style={{ animationDelay: "40ms" }}>
          <h2 className="font-mono-tech mb-4 text-[11px] tracking-[0.06em] text-[var(--m-fg-4)] uppercase">
            Experience
          </h2>
          <div className="flex flex-col gap-5">
            {EN_EXPERIENCE.map((item) => (
              <div key={`${item.period}-${item.org}`}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[14.5px] font-medium text-[var(--m-fg)]">{item.org}</span>
                  <span className="font-mono-tech shrink-0 text-[12px] text-[var(--m-fg-4)]">
                    {item.period}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-[1.65] text-[var(--m-fg-3)]">
                  <span className="text-[var(--m-fg-2)]">{item.role}</span> — {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="animate-minimal-enter mt-12" style={{ animationDelay: "70ms" }}>
          <h2 className="font-mono-tech mb-2 text-[11px] tracking-[0.06em] text-[var(--m-fg-4)] uppercase">
            Selected Projects
          </h2>
          <MinimalSpringList ariaLabel="Selected Projects">
            {EN_PROJECTS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                data-spring-item
                className="group relative z-10 flex items-center justify-between gap-4 px-3 py-[10px] text-[14px] text-[var(--m-fg)]"
              >
                <span className="truncate">{item.name}</span>
                <MinimalSlotMeta text={item.meta} external />
              </a>
            ))}
          </MinimalSpringList>
        </section>

        <footer
          className="animate-minimal-enter mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--m-border)] pt-6 text-[12.5px] text-[var(--m-fg-3)]"
          style={{ animationDelay: "100ms" }}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <CopyEmailButton label="zuozizhen@gmail.com" />
            {EN_SOCIALS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-0.5 transition-colors hover:text-[var(--m-fg)]"
              >
                <span>{item.label}</span>
                <HairlineArrow direction="up-right" />
              </a>
            ))}
          </div>

          <Link
            to="/terms"
            className="minimal-link-underline text-[12px] text-[var(--m-fg-4)] transition-colors duration-200 hover:text-[var(--m-fg)]"
          >
            Terms of Service
          </Link>
        </footer>
      </div>
    </MinimalPage>
  );
}
