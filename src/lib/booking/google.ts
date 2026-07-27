/**
 * Google Calendar API integration — server-only, Edge-compatible.
 * Handles service-account auth, freeBusy queries, and event insertion.
 *
 * Auth is a hand-rolled JWT-bearer flow (RFC 7523) on Web Crypto:
 * google-auth-library is Node-only, and these routes run on the Edge
 * runtime (Cloudflare Pages requires it for all dynamic routes).
 *
 * Env requirements:
 * - GOOGLE_SA_KEY_JSON: the full service-account JSON (from GCP console)
 * - BOOKING_CALENDAR_ID: the shared calendar's ID (calendar@group.calendar.google.com)
 */

import type { BookingRequest } from "./types";

interface ServiceAccountKey {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

/* Module-level caches: per-isolate on Edge, per-process on Node.
   The token refreshes 60s before expiry; the imported CryptoKey is
   keyed on the PEM so a rotated secret invalidates it. */
let cachedToken: { value: string; expiresAt: number } | null = null;
let cachedKey: CryptoKey | null = null;
let cachedKeyPem: string | null = null;

function parseKeyJson(): ServiceAccountKey {
  const keyJson = process.env.GOOGLE_SA_KEY_JSON;
  if (!keyJson) {
    throw new Error("GOOGLE_SA_KEY_JSON not set");
  }
  let keyObj: ServiceAccountKey;
  try {
    keyObj = JSON.parse(keyJson) as ServiceAccountKey;
  } catch {
    throw new Error("GOOGLE_SA_KEY_JSON is not valid JSON");
  }
  if (!keyObj.client_email || !keyObj.private_key) {
    throw new Error("GOOGLE_SA_KEY_JSON missing client_email or private_key");
  }
  return keyObj;
}

function base64urlFromBytes(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlFromString(s: string): string {
  return base64urlFromBytes(new TextEncoder().encode(s));
}

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  if (cachedKey && cachedKeyPem === pem) return cachedKey;
  const der = pem
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s+/g, "");
  const raw = Uint8Array.from(atob(der), (c) => c.charCodeAt(0));
  cachedKey = await crypto.subtle.importKey(
    "pkcs8",
    raw.buffer as ArrayBuffer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  cachedKeyPem = pem;
  return cachedKey;
}

/** Service-account access token via the JWT-bearer grant. */
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt - 60 > now) {
    return cachedToken.value;
  }

  const key = parseKeyJson();
  const tokenUri = key.token_uri ?? "https://oauth2.googleapis.com/token";

  const header = base64urlFromString(
    JSON.stringify({ alg: "RS256", typ: "JWT" }),
  );
  const claims = base64urlFromString(
    JSON.stringify({
      iss: key.client_email,
      scope: "https://www.googleapis.com/auth/calendar",
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    }),
  );
  const signingInput = `${header}.${claims}`;
  const cryptoKey = await importPrivateKey(key.private_key);
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(signingInput),
  );
  const assertion = `${signingInput}.${base64urlFromBytes(new Uint8Array(sig))}`;

  const res = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(
      `CONFIG: Google token exchange failed (${res.status}): ${text}`,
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
