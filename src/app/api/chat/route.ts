/**
 * POST /api/chat
 * Website assistant. Streams Claude's reply as plain text.
 *
 * Body: { messages: { role: "user" | "assistant", content: string }[] }
 * Reply: text/plain stream, or JSON { error } with a 4xx/5xx status.
 *
 * Needs ANTHROPIC_API_KEY in the Cloudflare Pages project's environment
 * variables (encrypted). Without it the route answers 503 and the widget
 * falls back to the email / booking links.
 */

import Anthropic from "@anthropic-ai/sdk";

import { SYSTEM_PROMPT } from "@/lib/chat/knowledge";

/* Cloudflare Pages (next-on-pages) runs every dynamic route on Edge. */
export const runtime = "edge";

const MODEL = "claude-opus-5-6";
const MAX_TURNS = 20;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TOTAL_CHARS = 16000;

/* Best-effort per-isolate rate limit: 20 requests per 10 minutes per IP.
   Isolates are short-lived and not shared, so this blunts a script
   hammering one edge location; a Cloudflare WAF rate-limiting rule on
   /api/chat is the hard limit. */
const WINDOW_MS = 10 * 60 * 1000;
const WINDOW_MAX = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > WINDOW_MAX;
}

function json(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

type ChatTurn = { role: "user" | "assistant"; content: string };

function parseMessages(body: unknown): ChatTurn[] | null {
  if (!body || typeof body !== "object") return null;
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TURNS) return null;
  let total = 0;
  const out: ChatTurn[] = [];
  for (const [i, m] of raw.entries()) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as { role?: unknown; content?: unknown };
    const expected = i % 2 === 0 ? "user" : "assistant";
    if (role !== expected || typeof content !== "string") return null;
    const text = content.trim();
    if (!text || text.length > MAX_MESSAGE_CHARS) return null;
    total += text.length;
    out.push({ role: expected, content: text });
  }
  if (total > MAX_TOTAL_CHARS || out[out.length - 1]!.role !== "user") return null;
  return out;
}

/* Only pages on this site may call the route. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, "forbidden");

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return json(503, "not_configured");

  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "local";
  if (rateLimited(ip)) return json(429, "rate_limited");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, "invalid_json");
  }
  const messages = parseMessages(body);
  if (!messages) return json(400, "invalid_messages");

  const client = new Anthropic({ apiKey });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      const push = (text: string) => {
        controller.enqueue(encoder.encode(text));
        sent = true;
      };
      const note = (text: string) => push(sent ? `\n\n${text}` : text);
      try {
        const claude = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 4096, // replies are a few sentences; this caps cost per request
          output_config: { effort: "low" }, // conversational Q&A over a fixed knowledge block
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
          messages,
        });

        for await (const event of claude) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            push(event.delta.text);
          }
        }

        const final = await claude.finalMessage();
        if (final.stop_reason === "refusal") {
          note("I can't help with that one here. For anything about a project, email growth@tglobal.in.");
        }
      } catch (error) {
        const msg =
          error instanceof Anthropic.RateLimitError
            ? "I'm getting a lot of questions right now. Try again in a minute, or email growth@tglobal.in."
            : "Something went wrong on my side. You can still reach the team at growth@tglobal.in.";
        if (!(error instanceof Anthropic.APIError)) console.error("chat stream failed", error);
        note(msg);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
