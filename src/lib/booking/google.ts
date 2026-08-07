/**
 * Google Calendar API integration — server-only, Edge-compatible.
 * Handles auth, freeBusy queries, and event insertion.
 *
 * Auth is an OAuth refresh-token grant, NOT a service account.
 * The tglobal.in organisation enforces
 * `iam.disableServiceAccountKeyCreation` (Google's Secure-by-Default
 * policy), so downloadable service-account keys cannot be issued. The
 * client chose the alternative on 2026-08-06 (see
 * docs/BOOKING-AUTH-DECISION.md): the calendar owner grants consent
 * once, and the site holds a revocable refresh token instead of a key
 * file. Nothing long-lived is downloadable, and the owner can revoke
 * it from their own Google account at any time.
 *
 * Because the token acts AS the calendar owner, no calendar sharing is
 * needed — BOOKING_CALENDAR_ID may simply be "primary".
 *
 * Env requirements (all server-only, never NEXT_PUBLIC_):
 * - GOOGLE_OAUTH_CLIENT_ID
 * - GOOGLE_OAUTH_CLIENT_SECRET
 * - GOOGLE_OAUTH_REFRESH_TOKEN  (from `node scripts/google-oauth.mjs`)
 * - BOOKING_CALENDAR_ID         ("primary" or a calendar address)
 */

import type { BookingRequest } from "./types";

const TOKEN_URI = "https://oauth2.googleapis.com/token";

/* Module-level cache: per-isolate on Edge, per-process on Node.
   Refreshed 60s before expiry. Access tokens live ~1 hour; the
   refresh token itself does not expire for an Internal Workspace app
   unless the owner revokes it. */
let cachedToken: { value: string; expiresAt: number } | null = null;

/** Exchange the long-lived refresh token for a short-lived access token. */
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt - 60 > now) {
    return cachedToken.value;
  }

  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("CONFIG: Google OAuth env vars are not set");
  }

  const res = await fetch(TOKEN_URI, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    /* invalid_grant means the owner revoked access, changed password
       in a way that invalidated tokens, or the consent expired. It is
       a CONFIG problem, not a transient one: re-run the consent
       script. Surfacing it as CONFIG makes the planner degrade to its
       honest "warming up" state instead of looking broken. */
    throw new Error(
      `CONFIG: Google token refresh failed (${res.status}): ${text}`,
    );
  }

  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) {
    throw new Error("CONFIG: Google token response missing access_token");
  }
  cachedToken = {
    value: data.access_token,
    expiresAt: now + (data.expires_in ?? 3600),
  };
  return cachedToken.value;
}

/**
 * Check if Google Calendar backend is configured.
 * Safe to call from client-side routes to gracefully degrade.
 */
export function isConfigured(): boolean {
  return !!(
    process.env.GOOGLE_OAUTH_CLIENT_ID &&
    process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
    process.env.GOOGLE_OAUTH_REFRESH_TOKEN &&
    process.env.BOOKING_CALENDAR_ID
  );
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

  const token = await getAccessToken();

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

  const token = await getAccessToken();

  /* 30-minute slot: calculate end time. */
  const startDt = new Date(req.start);
  const endDt = new Date(startDt.getTime() + 30 * 60 * 1000);

  /* Qualifying answers, one per line under the visitor block. Values
     are visitor-supplied, so they are length-capped and stripped of
     newlines — a description is plain text to Google, but an unbounded
     one still bloats every invite that quotes it. */
  const detailLines = (req.details ?? [])
    .slice(0, 10)
    .filter((d) => d.value.trim() !== "")
    .map(
      (d) =>
        `${d.label}: ${d.value.replace(/[\r\n]+/g, " ").trim().slice(0, 300)}`,
    )
    .join("\n");

  const eventBody = {
    summary: "First call — TGlobal",
    description: [
      "Booking from The Open Week",
      `Visitor: ${req.name} (${req.email})`,
      `Timezone: ${req.timeZone}`,
      ...(detailLines ? ["", detailLines] : []),
    ].join("\n"),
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
  };

  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?sendUpdates=all`,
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
