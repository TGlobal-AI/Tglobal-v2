# Setting up the website's booking calendar — steps for growth@tglobal.in

> Who this is for: the owner of the growth@tglobal.in Google account.
> Time needed: about 20 minutes, one time only. Free of cost.
> When you finish, send TWO things back to the developer (listed at the end).

## What this is, in one paragraph

The new contact page on tglobal.in has a live booking section ("The Open
Week"): visitors see real open half-hour slots from a calendar and can book
a call directly. No Calendly, no third-party scheduler, no monthly fee. The
website talks straight to Google Calendar. For that to work, Google needs
to let our website read and write ONE calendar that you own. You grant that
permission once, using the steps below. The website never sees your email,
your other calendars, or anything else in the account. Only the one
calendar you explicitly share.

## What you are actually creating

Google's way of giving a website access is called a "service account". It
is like creating a robot employee with its own email address. You will:
create the robot, download its password file (a small text file), and
share one calendar with it, the same way you would share a calendar with a
colleague. That is the whole trick.

## The steps

### Part 1 — Create the Google Cloud project (~5 min)

1. In a browser where you are signed in as growth@tglobal.in, open
   console.cloud.google.com
2. If it asks you to accept terms, accept. You do NOT need to add a
   credit card at any point.
3. At the top of the page there is a project picker (it may say
   "Select a project"). Click it, then click "NEW PROJECT".
4. Name it something clear, for example: tglobal-booking
   Leave everything else as it is. Click "CREATE".
5. Wait for the notification that the project is ready, then make sure it
   is selected in that same picker at the top.

### Part 2 — Switch on the Calendar API (~2 min)

6. In the left menu (or the search bar at the top), go to:
   "APIs & Services" → "Library".
7. Search for: Google Calendar API
8. Open it and press the blue "ENABLE" button.

### Part 3 — Create the service account and its key (~5 min)

9. Go to "APIs & Services" → "Credentials".
10. Click "+ CREATE CREDENTIALS" → "Service account".
11. Name: tglobal-booking-bot (or anything you like). Click
    "CREATE AND CONTINUE".
12. It will ask about roles and access. You can skip both optional steps —
    click "CONTINUE", then "DONE". No roles are needed.
13. You are back on the Credentials page. Under "Service Accounts", click
    the account you just created.
14. IMPORTANT: copy its email address (it looks like
    tglobal-booking-bot@tglobal-booking.iam.gserviceaccount.com).
    Paste it somewhere handy. You need it in Part 4.
15. Open the "KEYS" tab → "ADD KEY" → "Create new key" → choose
    "JSON" → "CREATE".
16. A small .json file downloads to your computer. This file is the
    robot's password. Treat it exactly like a password:
    do not forward it around, do not put it in a group chat.

### Part 4 — Share the booking calendar with the robot (~5 min)

17. Open calendar.google.com (still as growth@tglobal.in).
18. Decide which calendar the website should use. Two good options:
    - Use your main calendar (bookings land between your real meetings,
      and busy times in it automatically block booking slots), OR
    - Create a separate calendar just for website bookings: in the left
      panel, "+ " next to "Other calendars" → "Create new calendar",
      name it "Website bookings", create it.
      (Note: with a separate calendar, only THAT calendar's events block
      slots, so tell the developer which way you chose.)
19. Hover over the chosen calendar in the left panel → three dots →
    "Settings and sharing".
20. Scroll to "Share with specific people or groups" → "+ Add people
    and groups".
21. Paste the robot's email address from step 14.
22. Set the permission dropdown to: "Make changes to events".
    (This is what lets the website create the booking and send the
    calendar invites.) Click "Send".
23. On the same settings page, scroll to "Integrate calendar" and copy
    the "Calendar ID". For your main calendar it is simply
    growth@tglobal.in; for a created one it looks like
    xxxxxxxx@group.calendar.google.com.

## What to send back to the developer

Two items, and please send them PRIVATELY (a password manager share, or
any channel you already use for credentials — not a plain email if
avoidable, because item 1 is a password):

1. The .json key file from step 16.
2. The Calendar ID from step 23 (plus a note: main calendar or separate
   one).

## What happens after that

The developer puts those two values into the website's server
configuration (they are never visible in the browser). From then on:

- The contact page shows real open slots: weekdays, 09:00–17:30 IST,
  half-hour each, minus anything already on the calendar.
- When a visitor books, the event appears on your calendar and Google
  automatically emails calendar invites to BOTH sides, from your
  calendar, like any normal invite.
- Busy blocks you add to the calendar (holidays, focus time) instantly
  stop those times from being bookable. You manage availability by
  managing the calendar, nothing else to learn.

## Safety notes, for peace of mind

- The key only works on calendars explicitly shared with the robot's
  email. It cannot read mail, files, or any other calendar.
- You can cut off access at any time: remove the robot from the
  calendar's share list, or delete its key in the Cloud console
  ("Credentials" → the service account → KEYS → delete).
- Everything above is inside Google's free usage limits by a huge
  margin. No billing is involved.
