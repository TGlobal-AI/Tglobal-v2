/**
 * Google Calendar API integration — server-only.
 * Handles service-account auth, freeBusy queries, and event insertion.
 *
 * Env requirements:
 * - GOOGLE_SA_KEY_JSON: the full service-account JSON (from GCP console)
 * - BOOKING_CALENDAR_ID: the shared calendar's ID (calendar@group.calendar.google.com)
 */

import { GoogleAuth } from "google-auth-library";
import type { BookingRequest } from "./types";

/* Service-account JWT client, lazily initialized. */
let cachedAuthClient: GoogleAuth | null = null;

function getAuthClient(): GoogleAuth {
  if (cachedAuthClient) return cachedAuthClient;

  const keyJson = process.env.GOOGLE_SA_KEY_JSON;
  if (!keyJson) {
    throw new Error("GOOGLE_SA_KEY_JSON not set");
  }

  let keyObj: Record<string, unknown>;
  try {
    keyObj = JSON.parse(keyJson);
  } catch {
    throw new Error("GOOGLE_SA_KEY_JSON is not valid JSON");
  }

  cachedAuthClient = new GoogleAuth({
    credentials: keyObj as Record<string, unknown>,
    scopes: ["https://www.googleapis.com/auth/calendar"],
  });

  return cachedAuthClient;
}

/**
 * Check if Google Calendar backend is configured.
 * Safe to call from client-side routes to gracefully degrade.
 */
export function isConfigured(): boolean {
  return !!(process.env.GOOGLE_SA_KEY_JSON && process.env.BOOKING_CALENDAR_ID);
}

/**
 * Query freeBusy blocks for a week.
 * @param weekStartISO ISO-8601 date, e.g. "2026-07-27"
 * @param weekEndISO ISO-8601 date, e.g. "2026-08-02"
 * @returns array of busy intervals {start, end} in ISO-8601 UTC
 */
export async function freeBusy(
  weekStartISO: string,
  weekEndISO: string,
): Promise<Array<{ start: string; end: string }>> {
  const calendarId = process.env.BOOKING_CALENDAR_ID;
  if (!calendarId) throw new Error("BOOKING_CALENDAR_ID not set");

  const auth = getAuthClient();
  const token = await auth.getAccessToken();

  /* Google's freeBusy.query expects full ISO-8601 datetimes (with time part),
     not just dates. We use midnight UTC as the boundary. */
  const timeMin = `${weekStartISO}T00:00:00Z`;
  const timeMax = `${weekEndISO}T23:59:59Z`;

  const body = {
    timeMin,
    timeMax,
    items: [{ id: calendarId }],
  };

  const res = await fetch(
    "https://www.googleapis.com/calendar/v3/freeBusy",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 403 || res.status === 404) {
      throw new Error(`CONFIG: Google Calendar API error (${res.status}): ${text}`);
    }
    throw new Error(`Google Calendar API error (${res.status}): ${text}`);
  }

  interface FreeBusyResponse {
    calendars: Record<
      string,
      {
        busy?: Array<{ start: string; end: string }>;
        errors?: Array<{ reason: string; message: string }>;
      }
    >;
  }
  const data = (await res.json()) as FreeBusyResponse;

  if (!data.calendars || !data.calendars[calendarId]) {
    throw new Error("No calendar data in freeBusy response");
  }

  const busyBlocks = data.calendars[calendarId].busy || [];
  return busyBlocks.map((block) => ({
    start: block.start,
    end: block.end,
  }));
}

/**
 * Insert a booking event on the shared calendar.
 * @param req booking request with start time (ISO-8601 UTC), name, email, timezone
 * @returns Google Calendar event ID
 */
export async function insertEvent(req: BookingRequest): Promise<string> {
  const calendarId = process.env.BOOKING_CALENDAR_ID;
  if (!calendarId) throw new Error("BOOKING_CALENDAR_ID not set");

  const auth = getAuthClient();
  const token = await auth.getAccessToken();

  /* 30-minute slot: calculate end time. */
  const startDt = new Date(req.start);
  const endDt = new Date(startDt.getTime() + 30 * 60 * 1000);

  const eventBody = {
    summary: "First call — TGlobal",
    description: `Booking from The Open Week\nVisitor: ${req.name} (${req.email})\nTimezone: ${req.timeZone}`,
    start: {
      dateTime: req.start,
      timeZone: "UTC",
    },
    end: {
      dateTime: endDt.toISOString(),
      timeZone: "UTC",
    },
    attendees: [
      {
        email: req.email,
        responseStatus: "needsAction",
      },
    ],
    sendUpdates: "all", // Google sends invite to the attendee
  };

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventBody),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 403 || res.status === 404) {
      throw new Error(`CONFIG: Google Calendar API error (${res.status}): ${text}`);
    }
    throw new Error(`Google Calendar event insertion failed (${res.status}): ${text}`);
  }

  interface EventResponse {
    id: string;
  }
  const data = (await res.json()) as EventResponse;
  return data.id;
}
