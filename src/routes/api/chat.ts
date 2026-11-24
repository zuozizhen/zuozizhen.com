import { createFileRoute } from "@tanstack/react-router";
import { desc } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { createDb } from "@/db/client";
import { chatLogs } from "@/db/schema";
import { buildSystemPrompt } from "@/lib/chat-prompt";

type ChatMessage = {
  role: string;
  content: string;
};

type ChatRequestBody = {
  sessionId?: string;
  messages?: ChatMessage[];
};

type UpstreamPayload = {
  text?: unknown;
  choices?: Array<{
    delta?: {
      content?: unknown;
    };
    message?: {
      content?: unknown;
    };
  }>;
};

const encoder = new TextEncoder();
let tableEnsured = false;

async function ensureChatLogsTable(db?: D1Database) {
  if (!db || tableEnsured) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS chat_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
        session_id TEXT NOT NULL,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        model TEXT NOT NULL,
        ip TEXT,
        location TEXT,
        user_agent TEXT,
        created_at INTEGER NOT NULL
      )`,
    )
    .run();
  await db
    .prepare(`CREATE INDEX IF NOT EXISTS idx_chat_logs_created_at ON chat_logs(created_at DESC)`)
    .run();
  tableEnsured = true;
}

function sseEvent(name: string, payload: unknown) {
  return encoder.encode(`event: ${name}\ndata: ${JSON.stringify(payload)}\n\n`);
}

function textValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function extractText(payload: UpstreamPayload) {
  const text = textValue(payload.text);
  if (text) return text;

  const choice = payload.choices?.[0] ?? {};
  const deltaContent = textValue(choice?.delta?.content);
  if (deltaContent) return deltaContent;

  const messageContent = textValue(choice?.message?.content);
  if (messageContent) return messageContent;

  return "";
}

async function* readSseStream(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf("\n\n");
    while (sepIndex !== -1) {
      const chunk = buffer.slice(0, sepIndex);
      buffer = buffer.slice(sepIndex + 2);
      const lines = chunk.split("\n");
      let event = "message";
      const dataLines: string[] = [];

      for (const line of lines) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
      }

      if (dataLines.length > 0) yield { event, data: dataLines.join("\n") };
      sepIndex = buffer.indexOf("\n\n");
    }
  }
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: ({ request }) => handleChat(request),
      GET: ({ request }) => handleGetChatLogs(request),
    },
  },
});

async function handleGetChatLogs(request: Request) {
  const workerEnv = env as Env;
  const url = new URL(request.url);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const adminKey = (workerEnv.CHAT_ADMIN_KEY ?? process.env.CHAT_ADMIN_KEY ?? "").trim();

  const authHeader = request.headers.get("authorization") ?? "";
  const bearerKey = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const queryKey = (url.searchParams.get("key") ?? "").trim();
  const providedKey = bearerKey || queryKey;

  const authorized = adminKey ? providedKey === adminKey : isLocal;
  if (!authorized) {
    return Response.json(
      {
        error: adminKey
          ? "密钥验证未通过，请输入正确的 CHAT_ADMIN_KEY"
          : "线上环境请先配置 CHAT_ADMIN_KEY 环境变量后再查看访客提问记录",
      },
      { status: 401 },
    );
  }

  if (!workerEnv.DB) {
    return Response.json({ error: "D1 数据库未绑定" }, { status: 500 });
  }

  await ensureChatLogsTable(workerEnv.DB);
  const db = createDb(workerEnv.DB);
  const logs = await db.select().from(chatLogs).orderBy(desc(chatLogs.id)).limit(100);

  return Response.json({ count: logs.length, logs });
}

async function handleChat(request: Request) {
  const workerEnv = env as Env;
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null;
  const location = request.headers.get("cf-ipcountry") ?? null;
  const userAgent = request.headers.get("user-agent") ?? null;

  const response = new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });

  void (async () => {
    try {
      const body = (await request.json().catch(() => ({}))) as ChatRequestBody;
      const messages = body?.messages;
      if (!Array.isArray(messages) || messages.length === 0) {
        await writer.write(sseEvent("error", { message: "消息不能为空" }));
        return;
      }

      const sessionId =
        typeof body.sessionId === "string" && body.sessionId.trim()
          ? body.sessionId.trim().slice(0, 64)
          : "anonymous";

      const endpoint = workerEnv.AI_API_ENDPOINT ?? process.env.AI_API_ENDPOINT ?? "";
      const model = workerEnv.AI_MODEL ?? process.env.AI_MODEL ?? "";
      const apiKey = workerEnv.AI_API_KEY ?? process.env.AI_API_KEY ?? "";

      if (!endpoint || !model || !apiKey) {
        await writer.write(
          sseEvent("error", {
            message: "AI 配置缺失，请设置 AI_API_ENDPOINT / AI_API_KEY / AI_MODEL",
          }),
        );
        return;
      }

      const userMessages: ChatMessage[] = messages
        .map((m: ChatMessage) => ({
          role: String(m?.role || ""),
          content: String(m?.content || ""),
        }))
        .filter((m: ChatMessage) => m.role === "user" || m.role === "assistant");

      const latestQuestion =
        [...userMessages]
          .reverse()
          .find((m) => m.role === "user")
          ?.content?.trim() ?? "";

      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          stream: true,
          messages: [{ role: "system", content: buildSystemPrompt() }, ...userMessages],
        }),
      });

      if (!upstream.ok || !upstream.body) {
        await writer.write(sseEvent("error", { message: `upstream error: ${upstream.status}` }));
        return;
      }

      let fullText = "";
      for await (const event of readSseStream(upstream.body)) {
        if (!event.data || event.data === "[DONE]") continue;
        let payload: UpstreamPayload | null = null;
        try {
          payload = JSON.parse(event.data);
        } catch {
          payload = null;
        }
        if (!payload) continue;
        const text = extractText(payload);
        if (!text) continue;
        fullText += text;
        await writer.write(sseEvent("delta", { text }));
      }

      await writer.write(sseEvent("done", { text: fullText }));

      // Persist visitor question & AI answer into Cloudflare D1 (`chat_logs`)
      if (latestQuestion && fullText && workerEnv.DB) {
        try {
          await ensureChatLogsTable(workerEnv.DB);
          const db = createDb(workerEnv.DB);
          await db.insert(chatLogs).values({
            sessionId,
            question: latestQuestion,
            answer: fullText,
            model,
            ip,
            location,
            userAgent,
            createdAt: new Date(),
          });
        } catch (dbErr) {
          console.error("Failed to save chat log to D1:", dbErr);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "未知错误";
      await writer.write(sseEvent("error", { message }));
    } finally {
      await writer.close();
    }
  })();

  return response;
}
