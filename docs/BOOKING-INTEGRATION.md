# Booking Integration — Decision & Build Sheet

> 2026-07-24. Companion to DESIGN.md §7.0 v3.2 ("The Open Week").
> Research: exhaustive comparison of Cal.com (cloud/self-hosted), Calendly,
> Nylas, Google Calendar API direct, Easy!Appointments — verified against
> mid-2026 pricing/docs. Re-verify free-tier facts after ~2026-10.

## AUTH REVISED 2026-08-06

Still Google Calendar API direct, but the credential changed. The
organisation blocks service-account keys
(`iam.disableServiceAccountKeyCreation`), so auth is now an OAuth
refresh token granted once by the calendar owner. Consequences: no
`GOOGLE_SA_KEY_JSON`, no calendar sharing step (the token acts as the
owner), and the token is revocable from the owner's Google account.
See `docs/BOOKING-AUTH-DECISION.md` and
`docs/BOOKING-SETUP-FOR-GROWTH.md`.

## DECISION (revised 2026-07-24, client call): **Google Calendar API direct**

The client accepted the complexity trade for full ownership: no third-party
scheduler at all. We build on Google's free API (1M req/day):

- **Auth:** a GCP service account; the boss SHARES the availability calendar
  with the service-account email (simplest, no domain-wide delegation
  needed). Server-only credentials in env (`GOOGLE_SA_KEY_JSON` — never
  NEXT_PUBLIC). One-time GCP setup: project → enable Calendar API → create
  service account → download key → share calendar with its email
  (writer access).
- **Availability:** our own slot engine — working hours 09:00–17:30 IST
  Mon–Fri (the HUD's own clock) → 30-min slots minus `freebusy.query` busy
  blocks (query one week per request, cache 60s per week+tz key). All math
  in ISO-8601/UTC, rendered in the visitor's detected timezone.
- **Booking:** re-run freebusy for the single slot (race law) →
  `events.insert` on the shared calendar with visitor as attendee +
  `sendUpdates: "all"` → Google emails both calendar invites. Cancel/
  reschedule: our own tokenized links (event id + HMAC) hitting
  `events.delete` / re-insert.
- **Auto-ack (H+0 promise):** our booking route also fires the ack email
  (same sender infra as the form path) — we own the promise end-to-end.
- **What we now own (the accepted complexity):** slot generation, DST/
  timezone edges, the race re-check, token links, ack email. Est. 2–3
  weeks to production-grade per research; test gates below still apply.

## Runner-up (previous decision, kept for reference): Cal.com Cloud free tier

The boss's instinct was right — cal.com is the goldmine, but not the way
most sites use it. We use **zero cal.com UI**: their free tier includes the
**API v2** (`GET /v2/slots`, `POST /v2/bookings`), **unlimited Google
Calendar connections**, and **webhooks** — everything needed to power The
Open Week spread rendered entirely in our components. Their branding only
exists on their hosted pages, which we never show.

| What we need | Free tier? |
|---|---|
| Google Calendar availability sync (the boss's calendar) | ✅ unlimited connections |
| Fetch open slots (API) | ✅ `GET /v2/slots`, API key auth, 120 req/min |
| Create booking + GCal invite both sides | ✅ `POST /v2/bookings` |
| Cancel/reschedule links | ✅ v2 endpoints + cal.com emails |
| Webhooks (booking.created → our auto-ack/CRM) | ✅ all trigger types |
| Timezone math, OAuth token refresh, recurring rules | ✅ cal.com's problem, not ours |

**Cost: $0/mo** at our volume (Vercel + existing stack; cal.com free).

**Why not the alternatives:** Calendly = custom UI needs paid API, embed is
an iframe (banned). Nylas = production paywall. Self-hosted cal.com = full
control but ~$50/mo infra + DevOps time for zero design gain (revisit only
if data-ownership becomes a requirement). Google Calendar API direct =
$0 and fully ours, but 2–3 weeks of timezone/OAuth/conflict engineering
cal.com already does — wrong trade for now (it's the documented fallback if
cal.com's free tier ever degrades).

**Known caveats (design around, don't discover in prod):**
- Platform-plan APIs/Atoms are discontinued/unclear for new signups — we
  don't use them; plain API v2 with a personal API key is the whole story.
- `/v2/slots` has a reported date-range bug (GH #23770): query narrow
  ranges (one week at a time — which is exactly what The Open Week does)
  and always send `cal-api-version: 2024-08-13` + explicit `timeZone`.
- Rate limit 120 req/min: cache slot responses server-side ~60s per
  (week, timezone) key; the spread never hits cal.com per-visitor-scroll.

## Ops checklist (boss/one-time, ~1 hour)

1. Create free account at cal.com (company Google login).
2. Connect Google Calendar (Settings → Apps → Google Calendar) — pick the
   calendar that defines availability + where invites land.
3. Create ONE event type: "First call" · 30 min · working hours per the
   HUD's own clock (09:00–17:30 IST), Mon–Fri, buffer 15 min.
4. Settings → Developers → API Keys → create key → `.env.local` as
   `CAL_API_KEY` (server-only — never `NEXT_PUBLIC_`).
5. Note the event type ID → `CAL_EVENT_TYPE_ID`.
6. Settings → Developers → Webhooks → `booking.created` →
   `https://tglobal.in/api/webhooks/cal` + secret → `CAL_WEBHOOK_SECRET`.

## Build sheet (App Router)

- `src/app/api/booking/slots/route.ts` — GET: proxies `GET
  https://api.cal.com/v2/slots` (params: eventTypeId, start/end of the
  requested week, timeZone), 60s in-memory/edge cache, returns the week's
  slot map for the spread.
- `src/app/api/booking/route.ts` — POST: re-fetches the slot (race law,
  DESIGN.md v3.2), then `POST /v2/bookings` with attendee {name, email,
  timeZone} + metadata {source: "open-week"}; 409 → client shows "that
  slot just went" + refreshed spread. Sufficient at our volume per
  research (DB-lock class solutions only needed at 50+ concurrent).
- `src/app/api/webhooks/cal/route.ts` — verifies HMAC signature, on
  `booking.created` fires the auto-ack path (satisfies the H+0 promise on
  NC-2) and inks nothing client-side (the on-page stamp already happened).
- Client: The Open Week component per DESIGN.md v3.2 — timezone
  auto-detect (`Intl.DateTimeFormat().resolvedOptions().timeZone`) with
  the mono change-link, ISO-8601 everywhere, slots as buttons with full
  accessible names, selected slot re-validated on confirm.
- Emails: cal.com sends both calendar invites; the webhook auto-ack covers
  the contractual "auto-acknowledgement within a minute" beat. (Web3Forms
  auto-response remains the ack for the agreement/form path.)

## Test gates before ship

Two-tab race → one 409 handled gracefully · timezone switch re-renders the
same absolute slots · webhook signature rejected when invalid · slot cache
expires ≤60s · `npm run sweep -- /contact-us` parity · the booked clause
inks into the agreement (v3.2 graft).
