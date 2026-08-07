"use client";

/* Slot prefetch cache.
   ─────────────────────────────────────────────────────────────
   The planner only mounts on step two, so without this the request
   for the week starts the moment the visitor clicks "Continue" — and
   they watch a spinner having already done the work of filling seven
   fields. Firing it when the modal OPENS puts the round trip inside
   the time they spend typing, so the calendar is already there.

   Keyed by weekStart alone, not by timezone: the API returns absolute
   ISO instants and the client converts them for display, so the
   payload is identical whatever `tz` was sent. (The route echoes the
   timezone back in a field the planner does not read.) If the backend
   ever varies slot DATA by timezone, this key must grow to match. */

export interface SlotsResponse {
  readonly ok: boolean;
  readonly status: number;
  readonly body: unknown;
}

/* Matches the route's own 60s cache — beyond that a slot someone else
   just took could still look free. */
const TTL_MS = 60_000;

const entries = new Map<string, { at: number; promise: Promise<SlotsResponse> }>();

/* Settled results, readable synchronously. Awaiting an already-resolved
   promise still costs a microtask and a second render pass, which is
   the difference between the planner appearing instantly and appearing
   after a visible flash of the loading state. */
const settled = new Map<string, { at: number; value: SlotsResponse }>();

/** The prefetched week if it has already landed and is still fresh. */
export function peekSlots(weekStart: string): SlotsResponse | null {
  const hit = settled.get(weekStart);
  if (!hit) return null;
  if (Date.now() - hit.at >= TTL_MS) {
    settled.delete(weekStart);
    return null;
  }
  return hit.value;
}

export function getSlots(weekStart: string, tz: string): Promise<SlotsResponse> {
  const hit = entries.get(weekStart);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise;

  const promise = fetch(
    `/api/booking/slots?weekStart=${weekStart}&tz=${encodeURIComponent(tz)}`,
  ).then(async (res) => {
    const value: SlotsResponse = {
      ok: res.ok,
      status: res.status,
      body: (await res.json()) as unknown,
    };
    settled.set(weekStart, { at: Date.now(), value });
    return value;
  });

  /* A network failure must not be remembered as the answer for a
     minute — drop it so the next attempt actually retries. */
  promise.catch(() => {
    if (entries.get(weekStart)?.promise === promise) entries.delete(weekStart);
  });

  entries.set(weekStart, { at: Date.now(), promise });
  return promise;
}

/** Warm the cache without caring about the result. */
export function prefetchSlots(weekStart: string, tz: string): void {
  void getSlots(weekStart, tz).catch(() => {
    /* Swallowed on purpose: this is speculative work. If it failed,
       the planner's own fetch will surface the error properly. */
  });
}
