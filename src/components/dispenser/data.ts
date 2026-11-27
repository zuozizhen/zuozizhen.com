"use client";

export type CuratedWork = {
  slug: string;
  title: string;
  role: string;
  year: string;
  note: string;
  plates: string[];
};

export const CURATED_WORKS: CuratedWork[] = [
  {
    slug: "creatie-logo",
    title: "Creatie",
    role: "核心成员",
    year: "2024",
    note: "新一代 AI 原生产品工具的品牌形象与整体视觉表达构建",
    plates: [
      "/covers/creatie-logo.webp",
      "/plates/creatie-2.webp",
      "/plates/creatie-3.webp",
      "/plates/creatie-4.webp",
    ],
  },
  {
    slug: "mastergo",
    title: "MasterGo 0→1",
    role: "一号员工",
    year: "2021",
    note: "作为早期一号员工，从零参与并推进在线协同工具的产品形态与体验搭建",
    plates: [
      "/covers/mastergo.webp",
      "/plates/mg-2.webp",
      "/plates/mg-3.webp",
      "/plates/mg-4.webp",
    ],
  },
  {
    slug: "mastergo-design-system",
    title: "MasterGo DS",
    role: "体系构建",
    year: "2021",
    note: "面向复杂在线生产力软件的基础组件体系与工程协作规范",
    plates: [
      "/covers/mastergo-design-system.webp",
      "/plates/mds-2.webp",
      "/plates/mds-3.webp",
      "/plates/mds-4.webp",
    ],
  },
  {
    slug: "mastergo-logo",
    title: "莫高",
    role: "品牌焕新",
    year: "2023",
    note: "从 MasterGo 到中文品牌的阶段演进与识别体系升级",
    plates: [
      "/covers/mastergo-logo.webp",
      "/plates/mglogo-2.webp",
      "/plates/mglogo-3.webp",
      "/plates/mglogo-4.webp",
    ],
  },
  {
    slug: "smartisan",
    title: "Smartisan OS",
    role: "锤子科技",
    year: "2018",
    note: "参与锤子科技 Smartisan OS 系统级共享库与规范整理",
    plates: [
      "/covers/smartisan.webp",
      "/plates/smartisan-2.webp",
      "/plates/smartisan-3.webp",
      "/plates/smartisan-4.webp",
    ],
  },
];

export const PROJECT_CLEAN_COVER: Record<string, string> = {
  "creatie-logo": "/covers/creatie-logo.webp",
  "mastergo-logo": "/covers/mastergo-logo.webp",
  vision: "/covers/vision.webp",
  "mastergo-logo-old": "/covers/mastergo-logo-old.webp",
  "mastergo-design-system": "/covers/mastergo-design-system.webp",
  mastergo: "/covers/mastergo.webp",
  "lanhu-website": "/covers/lanhu-website.webp",
  smartisan: "/covers/smartisan.webp",
  "smartisan-web": "/covers/smartisan-web.webp",
  cachemoment: "/covers/cachemoment.webp",
};

export const PROJECT_CATEGORY: Record<string, "product" | "brand"> = {
  "creatie-logo": "brand",
  "mastergo-logo": "brand",
  vision: "brand",
  "mastergo-logo-old": "brand",
  "mastergo-design-system": "product",
  mastergo: "product",
  "lanhu-website": "product",
  smartisan: "product",
  "smartisan-web": "product",
  cachemoment: "product",
};

export function getCleanCover(slug: string, fallback?: string) {
  return PROJECT_CLEAN_COVER[slug] ?? fallback ?? "";
}

export const INDIE_PROJECTS = [
  {
    title: "FigmaChina",
    year: "2018",
    badge: "独立站点",
    desc: "国内较早建立的 Figma 中文社区与生态资源站点",
    href: "https://figmachina.com",
    coverClass: "figmachina",
  },
  {
    title: "NotionChina",
    year: "2021",
    badge: "独立站点",
    desc: "围绕 Notion 搭建的中文指南、工作流与模版整理空间",
    href: "https://notionchina.co",
    coverClass: "notionchina",
  },
  {
    title: "堆栈 Stack",
    year: "个人通讯",
    badge: "Substack",
    desc: "关于新项目、工具实践、阅读与日常思考的不定期书信",
    href: "https://zuozizhen.substack.com",
    coverClass: "elife",
  },
];

export const CAREER_TIMELINE = [
  {
    period: "2024",
    org: "Creatie",
    role: "设计中心负责人",
    detail: "参与 AI 原生产品工具的品牌构建与产品体验打磨",
  },
  {
    period: "2019 — 2023",
    org: "MasterGo · 莫高",
    role: "产品设计负责人",
    detail: "从零到一参与在线协同产品的早期规划、体系建设与品牌升级",
  },
  {
    period: "2018 — 至今",
    org: "FigmaChina / NotionChina / 独立项目",
    role: "发起人",
    detail: "持续围绕数字工具、内容社区与小型独立产品展开个人实践",
  },
  {
    period: "2018",
    org: "锤子科技 Smartisan",
    role: "Smartisan OS",
    detail: "参与操作系统界面与跨团队共享组件规范建设",
  },
  {
    period: "2017",
    org: "魔门云 CacheMoment",
    role: "早期成员",
    detail: "负责云服务控制台产品形态与官网体验重构",
  },
];

export const SOCIAL_LINKS = [
  { label: "X / Twitter", short: "X", href: "https://twitter.com/zuozizhen" },
  {
    label: "小红书",
    short: "小红书",
    href: "https://www.xiaohongshu.com/user/profile/5c5f7e25000000001000fc79",
  },
  { label: "GitHub", short: "GitHub", href: "https://github.com/zuozizhen" },
  { label: "Substack", short: "Substack", href: "https://zuozizhen.substack.com" },
  { label: "邮件", short: "邮件", href: "mailto:zuozizhen@gmail.com" },
];

export const AI_QUICK_PROMPTS = [
  "最近在忙什么、关注哪些方向？",
  "聊聊从零参与构建 MasterGo 的经历",
  "你做过哪些独立项目与文章？",
];
