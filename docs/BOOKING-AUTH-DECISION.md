# Website booking: one decision needed

> For the owner of growth@tglobal.in and whoever administers the
> tglobal.in Google organisation. Written 2026-08-05.
> Everything else is built and waiting; this is the only open question.

## DECIDED 2026-08-06: Option A

The client chose the sign-in consent route. Implemented the same day:
`src/lib/booking/google.ts` now uses an OAuth refresh-token grant, and
`scripts/google-oauth.mjs` collects the token. Setup steps live in
`docs/BOOKING-SETUP-FOR-GROWTH.md`. The rest of this document is the
reasoning that led there.

## Where we are

The website's "book a call" flow is finished. When someone books, the
site needs permission to do two things on **one** calendar:

1. read when you are busy, so it only offers free times;
2. create the meeting and send the invite to both sides.

Nothing else. It cannot read mail, files, or any other calendar.

We set up a Google Cloud project (`tglobal-booking`) and enabled the
Calendar API. The last step is the permission itself, and that is
where we hit a wall.

## The wall

The standard way is a "service account" — a robot user with a
downloadable key file. Our organisation blocks that:

> An Organization Policy that blocks service account key creation has
> been enforced on your organization.
> (`iam.disableServiceAccountKeyCreation`)

This is a sensible default. Downloadable keys are long-lived
passwords: if one leaks, it works from anywhere in the world until
somebody notices. Google now switches this off for new organisations
automatically.

So we choose between two honest options.

---

## Option A — Sign in once instead of using a key (recommended)

Rather than a robot with a key file, the website acts **as you**, using
the same kind of permission you grant when you click "Allow" for any
app that connects to your calendar.

**What you do (about five minutes, once):**

1. Approve a one-time sign-in screen on your own account, granting
   calendar access to our own app (built by us, inside our own
   organisation, not published to anyone).
2. That is the entire task. There is no key file to store or hand
   over, and no calendar to share with anybody.

**Why we prefer it:**

- No security policy has to be weakened. The organisation keeps its
  protection exactly as it is.
- Nothing long-lived is downloaded to anyone's laptop or sent over
  chat or email.
- You can revoke it yourself at any moment: **Google Account →
  Security → Your connections to third-party apps** → remove.
- Fewer steps overall than the original plan (the calendar-sharing
  step disappears completely).

**The honest trade-off:**

The permission is attached to your personal work account. If that
account is closed, or you revoke the access, bookings stop working
until someone signs in again. For a small team that is usually fine,
and it is easy to re-do.

**Cost to us:** a small code change on the website, roughly half a
day, already scoped.

---

## Option B — Allow key creation for this one project

An administrator with the "Organization Policy Administrator" role can
add an exception so that **this single project** (`tglobal-booking`) is
allowed to create a key. Everything else in the organisation keeps the
protection.

**What that involves:**

Cloud Console → Organization Policies → "Disable service account key
creation" → Manage policy → add a rule scoped to the
`tglobal-booking` project → Enforcement: Off → Save.

**Why it is tempting:** it ships fastest. The website code is already
written for this method; nothing changes on our side.

**Why we are cautious:**

- It relaxes a security control the organisation turned on
  deliberately.
- It produces a key file that then has to be handled carefully, kept
  out of email and chat, and rotated if anyone suspects exposure.
- If it is ever scoped to the whole organisation instead of the one
  project, the protection is gone everywhere. It must be scoped to
  this project only.

---

## Our recommendation

**Option A.** It costs us a little engineering time and costs you one
sign-in click. It keeps the organisation's security posture intact,
creates no file that can leak, and you can withdraw the permission
yourself whenever you want.

Choose Option B only if you would rather not have the booking tied to
a personal account and are comfortable with a project-scoped exception
plus careful handling of the key file.

## Either way, what we still need from you

The **Calendar ID** of the calendar the website should use:

- your main calendar (bookings land among your real meetings, and your
  real meetings automatically block times), which is simply
  `growth@tglobal.in`; **or**
- a separate calendar, e.g. "Website bookings" — cleaner separation,
  but then only that calendar's events block times.

Tell us which, and with Option A we will send a single link to click.
