/**
 * POST /api/booking
 * Create a booking (event on shared calendar + auto-ack email).
 *
 * Request body: BookingRequest (start, name, email, timeZone)
 * Response: BookingResult (success with eventId, or typed error)
 *
 * Flow:
 * 1. Validate input (email, time bounds, 30-min alignment, working hours)
 * 2. Re-fetch freeBusy for the slot (race detection)
 * 3. Insert event on Google Calendar
 * 4. Fire auto-ack email via Web3Forms (owner notification;
 *    Google invite via sendUpdates=all is the visitor's confirmation)
 * 5. Return eventId on success or SLOT_TAKEN/INVALID/CONFIG/ERROR on failure
 */

import type { BookingRequest, BookingResult } from "@/lib/booking/types";
import { freeBusy, insertEvent, isConfigured } from "@/lib/booking/google";

/* Cloudflare Pages (next-on-pages) requires every dynamic route on
   the Edge runtime; the whole booking stack is Web-API-only. */
export const runtime = "edge";

const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "8ca5ba96-be53-4698-bbc8-89b92c007835";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const BOOKING_WINDOW_DAYS = 28;
const SLOT_DURATION_MINUTES = 30;

/* Simple email regex, matches CTA.tsx pattern. */
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/* Check if ISO-8601 UTC time aligns to a 30-min boundary.
   e.g., 14:00:00Z ✓, 14:30:00Z ✓, 14:15:00Z ✗ */
function isAlignedTo30Min(isoTime: string): boolean {
  const dt = new Date(isoTime);
  const minutes = dt.getUTCMinutes();
  const seconds = dt.getUTCSeconds();
  const ms = dt.getUTCMilliseconds();
  return (minutes === 0 || minutes === 30) && seconds === 0 && ms === 0;
}

/* Check if time is within IST working hours (09:00–17:30).
   Input is ISO-8601 UTC; convert to IST (UTC+5:30) and check. */
function isWithinWorkingHours(isoTime: string): boolean {
  const dt = new Date(isoTime);
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDt = new Date(dt.getTime() + istOffsetMs);
  const istHours = istDt.getUTCHours();
  const istMinutes = istDt.getUTCMinutes();
  const istTotalMinutes = istHours * 60 + istMinutes;

  const workStart = 9 * 60; // 09:00
  const workEnd = 17.5 * 60; // 17:30

  return istTotalMinutes >= workStart && istTotalMinutes < workEnd;
}

/* Check if time is within the next 28 days from now. */
function isWithinBookingWindow(isoTime: string): boolean {
  const slotTime = new Date(isoTime);
  const maxTime = new Date(Date.now() + BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  return slotTime <= maxTime && slotTime > new Date();
}

/* Fire auto-ack email via Web3Forms to the owner.
   Visitor receives a Google Calendar invite via sendUpdates=all.
   This email is the owner's notification. */
async function sendAutoAckEmail(
  visitorName: string,
  visitorEmail: string,
  startISO: string,
): Promise<void> {
  const fd = new FormData();
  fd.append("access_key", WEB3FORMS_ACCESS_KEY);
  fd.append("from_name", "TGlobal Booking System");
  fd.append(
    "subject",
    `[Booking ack] ${visitorName} confirmed — ${new Date(startISO).toLocaleString("en-IN")}`,
  );
  fd.append("message", `Booking confirmation for ${visitorEmail}`);
  fd.append("botcheck", "");

  try {
    await fetch(WEB3FORMS_ENDPOINT, { method: "POST", body: fd });
  } catch (err) {
    /* Non-fatal: booking succeeded but email send failed.
       Log but don't throw. */
    console.error("[booking] auto-ack email failed:", err);
  }
}

export async function POST(request: Request): Promise<Response> {
  /* Gracefully degrade if backend not configured. */
  if (!isConfigured()) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "CONFIG",
        message:
          "Booking backend is not configured. Please try again in a few moments.",
      } as BookingResult),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Request body must be valid JSON",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const req = body as BookingRequest;

  /* `details` is free-form visitor input crossing a trust boundary.
     The cast above asserts a shape the network never guarantees, so
     anything that is not a {label, value} pair of strings is dropped
     rather than trusted — otherwise a malformed entry throws inside
     the event builder and a valid booking fails as a 500. */
  const details = Array.isArray(req.details)
    ? req.details
        .filter(
          (d): d is { label: string; value: string } =>
            !!d &&
            typeof d === "object" &&
            typeof (d as { label?: unknown }).label === "string" &&
            typeof (d as { value?: unknown }).value === "string",
        )
        .map((d) => ({ label: d.label, value: d.value }))
    : [];

  /* Validate required fields. */
  if (!req.start || !req.name || !req.email || !req.timeZone) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Missing required fields: start, name, email, timeZone",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate email. */
  if (!isValidEmail(req.email)) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Invalid email address",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate start time is ISO-8601. */
  try {
    new Date(req.start);
  } catch {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "start must be valid ISO-8601 datetime",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate alignment to 30-min boundary. */
  if (!isAlignedTo30Min(req.start)) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Slot must align to a 30-minute boundary",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate working hours. */
  if (!isWithinWorkingHours(req.start)) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Slot is outside working hours (09:00–17:30 IST)",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  /* Validate booking window. */
  if (!isWithinBookingWindow(req.start)) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: "INVALID",
        message: "Slot is not within the next 28 days",
      } as BookingResult),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  try {
    /* Re-fetch freeBusy for the specific day to check for races.
       Extract date from start time. */
    const startDt = new Date(req.start);
    const dayISO = startDt.toISOString().split("T")[0];
    const nextDayDt = new Date(startDt.getTime() + 24 * 60 * 60 * 1000);
    const nextDayISO = nextDayDt.toISOString().split("T")[0];

    const busyBlocks = await freeBusy(dayISO, nextDayISO);

    /* Check if the slot is now busy. */
    const endDt = new Date(
      startDt.getTime() + SLOT_DURATION_MINUTES * 60 * 1000,
    );
    const isNowBusy = busyBlocks.some(
      (block) =>
        new Date(block.start) < endDt && new Date(block.end) > startDt,
    );

    if (isNowBusy) {
      return new Response(
        JSON.stringify({
          ok: false,
          code: "SLOT_TAKEN",
          message: "That slot was just booked. The week has been refreshed.",
        } as BookingResult),
        { status: 409, headers: { "Content-Type": "application/json" } },
      );
    }

    /* Insert event. */
    const eventId = await insertEvent({ ...req, details });

    /* Fire auto-ack email (non-fatal if fails). */
    await sendAutoAckEmail(req.name, req.email, req.start);

    return new Response(
      JSON.stringify({
        ok: true,
        eventId,
        start: req.start,
      } as BookingResult),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create booking";

    /* CONFIG errors pass through; others are ERROR. */
    const isConfigError = message.includes("CONFIG:");
    const code = isConfigError ? "CONFIG" : "ERROR";
    const userMessage = isConfigError
      ? "Booking backend is not properly configured."
      : "Failed to create booking. Please try again or email growth@tglobal.in.";

    console.error("[booking]", code, message);

    return new Response(
      JSON.stringify({
        ok: false,
        code,
        message: userMessage,
      } as BookingResult),
      {
        status: isConfigError ? 200 : 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}
