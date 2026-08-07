# SUPERSEDED — do not follow

> 2026-08-06: this guide creates a service-account key, which the
> tglobal.in organisation blocks
> (`iam.disableServiceAccountKeyCreation`, Google Secure by Default).
> The project and Calendar API steps below were done and still stand;
> the key step cannot complete.
>
> **Use `docs/BOOKING-SETUP-FOR-GROWTH.md`** — the OAuth consent path
> the client chose. Kept here only as a record of the attempt.

---

# Booking setup, the fast way (Cloud Shell)

> For whoever has Google Cloud console access on the tglobal.in
> organisation. This is the same result as the click-by-click guide in
> BOOKING-SETUP-FOR-GROWTH.md, done in about two minutes of pasting.
> Organisation ID from the console: **340757895643**.

## Before you start

Two things need two different people (or one person with both):

| Step | Who can do it |
|------|---------------|
| Create the project + service account (below) | Anyone with Google Cloud access on tglobal.in |
| Share the calendar with the robot | Whoever owns **growth@tglobal.in**, because that is the calendar the website reads |

If the calendar owner is the boss, send him just the "Share the
calendar" section and the robot email this script prints.

## 1. Open Cloud Shell

In console.cloud.google.com, click the terminal icon `>_` in the top
right. It opens a shell already signed in as you. No install needed.

## 2. Paste this block

```bash
# A globally-unique project id (Google requires uniqueness across all of GCP)
PROJECT_ID="tglobal-booking-$(date +%s | tail -c 5)"

gcloud projects create "$PROJECT_ID" \
  --organization=340757895643 \
  --name="TGlobal Booking"

gcloud config set project "$PROJECT_ID"

# The Calendar API is free; no billing account required
gcloud services enable calendar-json.googleapis.com

gcloud iam service-accounts create booking-bot \
  --display-name="TGlobal booking bot"

SA="booking-bot@${PROJECT_ID}.iam.gserviceaccount.com"

gcloud iam service-accounts keys create key.json --iam-account="$SA"

echo
echo "════════════════════════════════════════════"
echo "ROBOT EMAIL (share the calendar with this):"
echo "$SA"
echo "════════════════════════════════════════════"
```

If project creation is refused, your account lacks the "Project
Creator" role on the organisation. Ask the org admin to grant it, or
to run this block themselves.

## 3. Share the calendar with the robot

In calendar.google.com, signed in as **growth@tglobal.in**:

1. Decide which calendar the website should use. Either the main
   calendar (bookings land between real meetings, and real meetings
   automatically block slots), or a new one: `+` next to "Other
   calendars" → "Create new calendar" → name it "Website bookings".
   **Tell the developer which one you chose** — with a separate
   calendar, only that calendar's events block slots.
2. Hover the calendar in the left panel → three dots → "Settings and
   sharing".
3. "Share with specific people or groups" → "+ Add people and groups".
4. Paste the ROBOT EMAIL the script printed.
5. Set the permission to **"Make changes to events"**. Send.
6. On the same page, scroll to "Integrate calendar" and copy the
   **Calendar ID**. For the main calendar it is just
   `growth@tglobal.in`; for a created one it looks like
   `abc123@group.calendar.google.com`.

## 4. Hand the two values over

Still in Cloud Shell:

```bash
# Prints the key as ONE line, ready to paste
cat key.json | tr -d '\n'
```

Then in the repo, add these two lines to `.env.local` (never commit
this file; it is already gitignored):

```
GOOGLE_SA_KEY_JSON='<paste the one-line JSON here, inside the quotes>'
BOOKING_CALENDAR_ID='growth@tglobal.in'
```

Use single quotes exactly as shown: the JSON contains double quotes.

Then delete the key from Cloud Shell so it does not sit in a home
directory forever:

```bash
shred -u key.json 2>/dev/null || rm -f key.json
```

## 5. Restart and check

Restart the dev server, then:

```bash
curl -s "http://localhost:3000/api/booking/slots?weekStart=$(date -d 'next monday' +%F)&tz=Asia/Kolkata" | head -c 200
```

- Still `{"ok":false,"code":"CONFIG"}` → the env vars are not being
  read; check the file name and restart.
- A JSON block with days and times → it works. The booking modal will
  show real slots.

## Safety notes

- The key file is a password. Share it through a password manager or
  an existing credentials channel, not plain email or chat.
- It only works on calendars explicitly shared with the robot email.
  It cannot read mail, files, or any other calendar.
- Revoke any time: remove the robot from the calendar's share list, or
  delete the key in the console under IAM → Service Accounts → Keys.
- Everything above sits inside Google's free tier by a wide margin.
