import { z } from "zod";
import { AI_SYSTEM_MESSAGE } from "@/data/ai-knowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DEEPSEEK_ENDPOINT = "https://api.deepseek.com/chat/completions";
const MAX_HISTORY_MESSAGES = 8;
const REQUEST_TIMEOUT_MS = 45_000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;

const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(1500),
});

const requestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(16),
});

const rateLimitStore = new Map<string, number[]>();

function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

function isRateLimited(ip: string) {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (rateLimitStore.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitStore.set(ip, recent);
  if (rateLimitStore.size > 500) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        rateLimitStore.delete(key);
      }
    }
  }
  return false;
}

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    return Response.json({ error: "DEEPSEEK_API_KEY is not configured" }, { status: 503 });
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return Response.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request messages" }, { status: 400 });
  }

  const history = parsed.data.messages.slice(-MAX_HISTORY_MESSAGES);
  if (history[history.length - 1]?.role !== "user") {
    return Response.json({ error: "Last message must be from user" }, { status: 400 });
  }

  const model = process.env.DEEPSEEK_MODEL?.trim() || "deepseek-chat";
  const upstreamController = new AbortController();
  const timeoutId = setTimeout(() => upstreamController.abort(), REQUEST_TIMEOUT_MS);

  const onClientAbort = () => upstreamController.abort();
  request.signal.addEventListener("abort", onClientAbort, { once: true });

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(DEEPSEEK_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: AI_SYSTEM_MESSAGE }, ...history],
        stream: true,
        temperature: 0.3,
        max_tokens: 1024,
      }),
      signal: upstreamController.signal,
    });
  } catch {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", onClientAbort);
    return Response.json({ error: "Failed to reach DeepSeek API" }, { status: 502 });
  }

  if (!upstreamResponse.ok || !upstreamResponse.body) {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", onClientAbort);
    return Response.json(
      { error: `Upstream DeepSeek error (${upstreamResponse.status})` },
      { status: upstreamResponse.status >= 400 && upstreamResponse.status < 500 ? upstreamResponse.status : 502 },
    );
  }

  const reader = upstreamResponse.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || !line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (payload === "[DONE]") {
              controller.close();
              return;
            }
            try {
              const json = JSON.parse(payload) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) {
                controller.enqueue(encoder.encode(delta));
              }
            } catch {
              // Ignore malformed partial SSE frames.
            }
          }
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      } finally {
        clearTimeout(timeoutId);
        request.signal.removeEventListener("abort", onClientAbort);
        reader.releaseLock();
      }
    },
    cancel() {
      clearTimeout(timeoutId);
      request.signal.removeEventListener("abort", onClientAbort);
      upstreamController.abort();
      void reader.cancel();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
