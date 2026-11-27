export type Resource = {
  href: string;
  badgeText: string;
  isPaid?: boolean;
  platform: string;
  title: string;
  description: string;
  buttonText: string;
  image: string;
  className: string;
};

export const resources: Resource[] = [
  {
    href: "https://afdian.com/item/40d6ab9a3a9111ee96535254001e7c00",
    badgeText: "¥12",
    isPaid: true,
    platform: "FIGMA · NOTION · 全套合集",
    title: "极简简历模版包",
    description: "包含多套精选排版的简历合集，开箱即用，专注清晰表达经历与作品。",
    buttonText: "获取模版包",
    image:
      "https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/1bd8c797-f7ef-40ea-5bb5-c78f9e2c6600/public",
    className: "cv",
  },
  {
    href: "https://arlogrey.lemonsqueezy.com/checkout/buy/0c70f01e-b150-4175-b286-ed21ee5a57b6",
    badgeText: "免费",
    platform: "NOTION",
    title: "Notion 极简简历模版",
    description: "轻量在线简历页面，支持一键复制为个人主页或导出为干净的 PDF。",
    buttonText: "免费获取",
    image:
      "https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/c4fc8e3e-d325-4878-55fb-8fac8b29d400/public",
    className: "cv-notion",
  },
  {
    href: "https://arlogrey.lemonsqueezy.com/checkout/buy/a8c1d2ff-7a1c-41e8-a6b7-3b38c3ec60ad",
    badgeText: "免费",
    platform: "FIGMA",
    title: "Figma 极简简历模版",
    description: "基于 Auto Layout 搭建的自由排版简历文件，适合设计师与产品人精细微调。",
    buttonText: "免费获取",
    image:
      "https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/acca6db3-5fe6-4b3e-81bf-172cbc202d00/public",
    className: "cv-figma-free",
  },
  {
    href: "https://www.notion.so/zh-cn/templates/personal-year-end-summary",
    badgeText: "免费",
    platform: "NOTION",
    title: "Notion 个人年终总结模版",
    description: "结构化梳理年度回顾、关键里程碑、书影音清单与新一年目标。",
    buttonText: "免费获取",
    image:
      "https://imagedelivery.net/8B08sdLvw783CQcaKhUoYw/69d59800-9888-40fb-633b-48d7504d5600/public",
    className: "year-end-notion",
  },
];
