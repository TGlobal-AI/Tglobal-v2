# Connecting the website to your calendar

> For the owner of **growth@tglobal.in**, plus whoever has Google Cloud
> access on tglobal.in. Updated 2026-08-06 after the decision to use
> sign-in consent instead of a key file (docs/BOOKING-AUTH-DECISION.md).
> Total time: about ten minutes, once. Free.

## What this does

The website's "book a call" flow needs permission to do two things on
one calendar: see when you are busy, so it only offers free times, and
create the meeting so Google sends the invite to both sides. That is
all it can do. It cannot read mail, files, or any other calendar.

You grant that permission by approving a sign-in screen once, the same
way you would for any app that connects to your calendar. Nothing is
downloaded, and you can withdraw it yourself at any time.

Because the website acts as you, **no calendar sharing is needed.**

## Part 1 — Create the app (Google Cloud console)

Anyone with Cloud access on tglobal.in can do this part, in the
existing **tglobal-booking** project.

1. Go to **APIs & Services → OAuth consent screen**.
2. User type: **Internal**. This matters — it keeps the app private to
   tglobal.in, needs no Google review, and keeps the permission from
   expiring after a week. Click Create.
3. Fill in the three required fields: App name (`TGlobal website
   booking`), User support email, and Developer contact email. Save
   and continue through the remaining steps.
4. Go to **APIs & Services → Credentials → + Create credentials →
   OAuth client ID**.
5. Application type: **Web application**. Name it `Booking consent`.
6. Under **Authorised redirect URIs**, click ADD URI and enter exactly:

   ```
   http://localhost:5555/callback
   ```

   This is only used during the one-time approval on a developer
   machine. Nothing is exposed publicly.
7. Click CREATE. Google shows a **Client ID** and a **Client secret**.
   Keep that dialog open, or copy both somewhere safe for a moment.

## Part 2 — Approve it (the calendar owner)

Run on a developer machine, with the repository checked out:

```bash
node scripts/google-oauth.mjs
```

It asks for the Client ID and secret from Part 1, then prints a URL.

1. Open that URL in a browser **signed in as growth@tglobal.in**. If
   the developer is running the script, they can send the URL to you
   and you open it yourself; the approval must happen on the calendar
   owner's account.
2. Google asks whether TGlobal website booking may see and change your
   calendar. Approve it.
3. The browser says "Approved", and the terminal prints four lines of
   configuration.

If Google skips straight past without asking, the account has approved
this app before. Remove it at
[myaccount.google.com/permissions](https://myaccount.google.com/permissions)
and run the script again.

## Part 3 — Which calendar?

The last printed line is the calendar choice:

- `BOOKING_CALENDAR_ID='primary'` — your main calendar. Bookings land
  among your real meetings, and your real meetings automatically block
  booking times. This is the usual choice.
- `BOOKING_CALENDAR_ID='...@group.calendar.google.com'` — a separate
  calendar (for example one called "Website bookings"). Cleaner
  separation, but only that calendar's events block times, so meetings
  on your main calendar will NOT protect you from double-booking.

Tell the developer which you want.

## Part 4 — Go live

The developer pastes the four lines into `.env.local` (and into the
hosting environment for the live site), restarts, and checks that the
booking modal shows real times instead of "the open week is warming
up".

## Afterwards

- **Managing availability** is just managing your calendar. Block time,
  add holidays, mark focus time — those slots stop being offered
  immediately.
- **Working hours** are currently Monday to Friday, 09:00–17:30 IST, in
  30-minute slots, with a 2-hour minimum notice. Say the word if you
  want those changed.
- **Revoking access** takes two clicks:
  [myaccount.google.com/permissions](https://myaccount.google.com/permissions)
  → TGlobal website booking → Remove. Bookings stop until someone
  approves again.
- **The refresh token is a password.** It should travel through a
  password manager, never plain email or chat, and it must never be
  committed to the repository (`.env.local` is already ignored).
