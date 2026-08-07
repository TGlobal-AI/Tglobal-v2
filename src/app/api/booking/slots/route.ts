/**
 * GET /api/booking/slots
 * Fetch available slots for a given week.
 *
 * Query params:
 * - weekStart: ISO-8601 date, e.g. "2026-07-27" (Monday)
 * - tz: IANA timezone ID (client's detected zone, for reference only)
 *
 * Returns WeekSlots JSON or graceful CONFIG error if backend unconfigured.
 * Caches results for 60 seconds per (weekStart, tz) key.
 */

import type { WeekSlots } from "@/lib/booking/types";
import { freeBusy, isConfigured } from "@/lib/booking/google";
import { generateWeekSlots } from "@/lib/booking/slots";

/* Cloudflare Pages (next-on-pages) requires every dynamic route on
   the Edge runtime; the whole booking stack is Web-API-only. */
export const runtime = "edge";

/* In-memory cache: (weekStart + tz) → { data, expiresAt }
   NOTE: Serverless cold-start invalidates cache each request; on Vercel Edge
   Functions or sustained traffic, this provides 60s parity within a single
   deployment instance. For distributed cache (Upstash, DynamoDB), migrate
   the { key, data, expiresAt } triplet to a remote store. */
const slotCache = new Map<
  string,
  { data: WeekSlots; expiresAt: number }
>();

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const weekStart = url.searchParams.get("weekStart");
  const tz = url.searchParams.get("tz") || "Asia/Kolkata";

  /* Gracefully degrade if backend not configured. */
  if (!isConfigured()) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "CONFIG",
        message:
          "Booking backend is not configured. Please try again in a few moments.",
      } as const),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  if (!weekStart) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "weekStart query parameter is required",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate weekStart is ISO-8601 date-like. */
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "weekStart must be ISO-8601 date (YYYY-MM-DD)",
      }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const cacheKey = `${weekStart}:${tz}`;
  const cached = slotCache.get(cacheKey);
  const now = Date.now();

  if (cached && cached.expiresAt > now) {
    return new Response(JSON.stringify(cached.data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    /* Compute the end of the week (Sunday). */
    const weekStart_dt = new Date(`${weekStart}T00:00:00Z`);
    const weekEnd_dt = new Date(weekStart_dt.getTime() + 6 * 24 * 60 * 60 * 1000);
    const weekEndISO = weekEnd_dt.toISOString().split("T")[0];

    /* Fetch busy blocks from Google Calendar. */
    const busyBlocks = await freeBusy(weekStart, weekEndISO);

    /* Generate slot map. */
    const nowISO = new Date().toISOString();
    const slots = generateWeekSlots(weekStart, busyBlocks, nowISO);

    /* Cache for 60 seconds. */
    slotCache.set(cacheKey, {
      data: slots,
      expiresAt: now + 60 * 1000,
    });

    return new Response(JSON.stringify(slots), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to fetch available slots";

    /* CONFIG errors (from google.ts) pass through; others are ERROR. */
    const isConfigError = message.includes("CONFIG:");
    const code = isConfigError ? "CONFIG" : "ERROR";
    const userMessage = isConfigError
      ? "Booking backend is not properly configured."
      : "Failed to fetch available slots. Please try again.";

    console.error("[slots]", code, message);

    /* A misconfigured or revoked credential is NOT a crash: the route
       ran fine and is honestly reporting that booking is unavailable.
       Returning 500 for it makes every "warming up" page view look
       like a server fault in Cloudflare logs and error monitoring —
       and that state is guaranteed to occur (before the calendar
       owner grants consent, and again if they ever revoke it). 503
       says "temporarily unavailable", which is the truth, and matches
       the 200+CONFIG the not-configured branch above already returns.
       The client treats any CONFIG payload the same way either. */
    return new Response(
      JSON.stringify({
        ok: false,
        code,
        message: userMessage,
      }),
      {
        status: isConfigError ? 503 : 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
