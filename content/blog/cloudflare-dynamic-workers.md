---
draft: false
title: "Cloudflare Dynamic Workers 到底能干什么"
snippet: "Cloudflare 推出了一个新功能：Cloudflare Dynamic Workers，加强了 Agent的开发和运行体验，我让 AI 分析了这篇技术博客，看看我们基于这个功能具体能做什么： 这篇文章介绍了 Cloudflare 的 Dynamic Worker"
image: "/blog/cloudflare-dynamic-workers/cover.jpg"
published_at: "2026-03-25"
source: "https://x.com/zuozizhen/status/2036500831592390703"
---

Cloudflare 推出了一个新功能：Cloudflare Dynamic Workers，加强了 Agent的开发和运行体验，我让 AI 分析了这篇技术博客，看看我们基于这个功能具体能做什么：

> [查看引用推文 ↗](https://x.com/i/status/2036429081214886183)

---

这篇文章介绍了 Cloudflare 的 **Dynamic Worker Loader**（动态 Worker 加载器），解决的核心问题是：

> **AI 代理（Agent）需要执行 AI 生成的代码，这些代码需要在安全沙箱中运行。**

## 技术对比

![](/blog/cloudflare-dynamic-workers/img-01.png)

## 核心理念：Code Mode

传统方式：AI Agent → 一个一个调用工具（tool call） Code Mode：AI Agent → **写一段代码，一次性调用多个 API**，在沙箱中执行

好处：

- 减少 token 消耗（最高减 81%）
- 减少延迟（不用来回多轮对话）
- 结果更好（代码可以做循环、条件判断等复杂逻辑）

## 你能基于这个做什么产品？

1. **AI 应用生成平台**（最直接的场景）

用户用自然语言描述需求 → AI 生成完整应用代码 → Dynamic Worker 直接运行

```
用户："帮我做一个能查天气的 API"
AI → 生成代码 → 部署到 Dynamic Worker → 返回可用的 URL
```

**产品形态**：类似 Bolt.new、v0.dev，但后端逻辑也能直接运行

2. **智能自动化/工作流平台**

类似 Zapier/Make，但用户用自然语言描述自动化逻辑：

```
用户："每天早上9点检查我的 Gmail，如果有来自老板的邮件，
      总结内容发到我的 Slack"
AI → 生成自动化代码 → 在 Dynamic Worker 中定时执行
```

文章中提到的 **Zite** 就是这么做的。

3. **增强版 AI Agent 平台**

构建能"写代码执行任务"的 Agent：

```javascript
// 用户问："帮我分析这个数据库里上个月的销售趋势"
// AI 不是调用一个个工具，而是直接写代码：
const data = await env.DB.query("SELECT * FROM sales WHERE date > '2025-02-01'");
const grouped = data.reduce((acc, row) => {
  acc[row.category] = (acc[row.category] || 0) + row.amount;
  return acc;
}, {});
return Object.entries(grouped)
  .sort((a, b) => b[1] - a[1])
  .map(([cat, total]) => `${cat}: $${total}`);
```

4. **安全的代码执行服务**（给其他开发者用的基础设施）

提供 API，让其他产品可以安全执行用户提交的代码：

- 在线编程教育平台（执行学生代码）
- 数据分析平台（用户写自定义分析脚本）
- 插件/扩展系统（让用户用代码扩展你的产品）

5. **智能 API 网关/代理**

用户只需提供 API 的 TypeScript 类型定义，平台就能：

- 自动生成文档
- 让 AI Agent 通过自然语言调用任意 API
- 做权限控制和凭证注入

## 实际使用示例

```javascript
// 你的主 Worker
export default {
  async fetch(request, env) {
    const userPrompt = await request.text();
    
    // 1. 让 AI 生成代码
    const aiResponse = await env.AI.run("@cf/meta/llama-3.1-70b-instruct", {
      messages: [{
        role: "system",
        content: `你是一个代码生成器。用户会描述需求，你生成 JavaScript 代码。
                  可用 API: env.KV.get(key), env.KV.put(key, value), env.DB.query(sql)`
      }, {
        role: "user", 
        content: userPrompt
      }]
    });
​
    // 2. 在安全沙箱中执行 AI 生成的代码
    const worker = env.LOADER.load({
      compatibilityDate: "2026-03-01",
      mainModule: "agent.js",
      modules: { "agent.js": aiResponse.response },
      env: { 
        KV: env.MY_KV,      // 给沙箱有限的能力
        DB: env.MY_DB 
      },
      globalOutbound: null,  // 禁止访问外网
    });
​
    // 3. 执行并返回结果
    const result = await worker.getEntrypoint().run();
    return Response.json(result);
  }
}
```

## 关键优势总结

1. **便宜**：$0.002/次（beta 期间免费），远低于 AI 推理成本
2. **快**：毫秒级启动，用完即弃
3. **安全**：V8 沙箱隔离 + 网络控制 + 凭证注入
4. **简单**：几行代码就能用，不需要管理容器/基础设施
5. **规模**：自动扩展，无并发限制

**总结一句话**：如果你在做任何需要"安全执行 AI 生成代码"或"安全执行用户代码"的产品，Dynamic Workers 是目前最轻量、最快、最便宜的方案。
