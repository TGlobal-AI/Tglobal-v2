# The Booking Modal — design spec

> 2026-08-05. Rhyth's brief: the boss wants the booking experience from
> revspot.ai (a modal that takes a few details, then shows a calendar)
> rather than a full contact page. Ruling the same day: the calendar
> step is OURS (the Google Calendar backend already built), not a
> Calendly embed. The existing /contact-us page is KEPT and hidden, not
> deleted.

## Why not just copy the reference

revspot.ai's step 2 is a Calendly iframe: their type, their palette,
a "POWERED BY Calendly" ribbon and a "Calendar not loading?" escape
hatch. Removing that branding costs a paid plan, an iframe cannot be
themed to our system, and it would leave the booking backend in this
repo unused. We copy the FLOW, not the plumbing.

## The flow

Two steps, one panel. Never auto-opens; only a deliberate click.

```
  ┌──────────────────────────────────────────────┐
  │  ● BOOK THE FIRST CALL                    ×  │
  │                                              │
  │  Start your Monday.                          │
  │  Three details, then pick a time.            │
  │                                              │
  │  01 FULL NAME *                              │
  │  ────────────────────────────────────────    │
  │  02 WORK EMAIL *                             │
  │  ────────────────────────────────────────    │
  │  03 PHONE *          [+91 ▾] ───────────     │
  │                                              │
  │        [ Continue to pick a time  → ]        │
  │                                              │
  │  Rather send a written brief? Open the       │
  │  record →                                    │
  └──────────────────────────────────────────────┘
                        ↓
  ┌──────────────────────────────────────────────┐
  │  ● ALMOST THERE                           ×  │
  │                                              │
  │  Pick a slot.                                │
  │  Thanks, {first name}. Choose a time.        │
  │                                              │
  │  MON 11  TUE 12  WED 13  THU 14  FRI 15      │
  │   9:30    9:30            9:30   10:00       │
  │  10:30           11:00   11:30               │
  │                                              │
  │  India, Sri Lanka Time · CHANGE              │
  └──────────────────────────────────────────────┘
                        ↓
              FILED / confirmed state
```

## Field schema (NEW — a deliberate exception)

The frozen seven-field schema (`src/lib/contact/schema.ts`) governs the
ENQUIRY path: homepage CTA and /contact-us, which must stay identical to
each other. The modal is a different job — booking a call, not filing a
brief — and the conversion data is unambiguous: 3 fields convert around
25%, 5 fields around 17%, 7+ collapse to 7–11% (Digital Applied and
Foundry CRO benchmarks, 2026). So the modal takes three:

| # | Field | Notes |
|---|-------|-------|
| 01 | Full name | Used in the step-2 greeting and the calendar invite |
| 02 | Work email | The invite goes here; validated with the shared validator |
| 03 | Phone | Country picker reused from the existing form |

Reused verbatim: `CountryPicker`, `isValidEmail`, the row anatomy (label
on the rule, margin-note errors), the violet-punctuation line numbers.
Industry is deliberately NOT collected: it costs a field for something a
senior engineer can ask on the call. If the boss insists, it becomes an
optional fourth row, never required.

## Order of the steps

The boss's reference is details-first, and this spec follows it. Worth
knowing: the research is consistent that time-first (calendar, then a
short confirm) converts better, because people want to see availability
before they hand over contact details. Our own OpenWeek planner already
works that way. Swapping the two steps is a small change if he ever
wants to test it.

## Anatomy and tokens

- **Scrim** — flat ink at 55% opacity. No backdrop blur: the design
  system bans blur (Firefox renders it hard) and glassmorphism.
- **Panel** — paper cream `--color-paper-cream`, 4px radius, hairline
  ink border, one soft shadow. 32px padding desktop, 24px mobile.
  Max width 560px on step 1; 720px on step 2 so the week grid breathes.
- **Eyebrow** — mono, uppercase, tracked `0.16em`, with a violet dot.
  This is the one № -free eyebrow on the site: a modal is not a page
  section, so it borrows the dot from the reference instead.
- **Headline** — display scale, ink, with the house Instrument Serif
  italic accent on the last word.
- **Fields** — the ledger row: mono label on the rule, 19/22px writing
  text, border-bottom only, focus inks the rule violet, errors as
  right-margin notes.
- **Button** — the house pill: violet ground, white text, sentence
  case, 48px minimum, arrow glyph.
- **Footnote** — links to the hidden /contact-us for anyone who would
  rather write a brief than book a call.

## Measured against the reference

Autopsied revspot.ai directly (read only, nothing submitted). What we
take, what we correct:

| Their build | Ours |
|---|---|
| 520px panel, 40px padding, 20px radius | 560px, 32px padding, 4px radius (house radius; theirs is rounder than our system allows) |
| Scrim `rgba(18,18,16,.44)` + 6px backdrop blur | Same 44% ink scrim, NO blur (banned: Firefox renders it hard) |
| Entry 260ms `cubic-bezier(0.22,1,0.36,1)` | Same curve — it is already our house ease — but opacity only, no scale |
| Geist, golden accent | Albert Sans + Instrument Serif accent, violet punctuation |
| Floating labels | Ledger rows: mono label on the rule (better for screen readers) |
| "Continue to pick a slot →" | Keep this exact clarity; a vague "Next" would be worse |
| "We use these details to prepare your demo, nothing else." | Keep the reassurance, in our voice |
| Turnstile after the fields, not before | Good call if we ever add it |

Their accessibility gaps we must NOT inherit: no focus trap (tab
escapes the dialog), no visible focus ring, no `prefers-reduced-motion`
handling, floating labels not programmatically associated, and a
placeholder of `" "` that reads as nothing. Our floor below fixes all
five.

## Motion

Opacity only, 200ms, house ease. No scale, no slide. Under
`prefers-reduced-motion: reduce` the panel appears with no transition at
all. The scrim fades on the same curve. Step changes crossfade; the
panel height animates only if it can do so without layout jump, else it
snaps.

## Mobile

Below 768px the panel becomes a full-screen sheet (the pattern that
outperforms centred dialogs on phones), with the close affordance top
right and the same two steps. The week grid scrolls horizontally inside
its own container so the page body never scrolls sideways.

## Accessibility floor

- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` the headline.
- Focus moves to the panel on open and RETURNS to the trigger on close.
- Focus is trapped while open; Tab cycles inside.
- Escape always closes. A visible close button always exists.
- Body scroll locks while open (and Lenis is stopped, then resumed).
- The timezone label repeats on the slot step, never only once.

## Triggers

Every primary call to action opens the modal instead of navigating:
navbar "Start Building" (desktop and mobile), Hero, AboutCTA, WorkCTA,
the /process billboard, and the footer "Contact Us". The modal never
opens on load, on scroll, or on exit intent.

## What happens to the contact page

`/contact-us` stays exactly as built and keeps working. It is removed
from the navbar, the footer and the sitemap, and marked `noindex`, so it
is reachable only by direct link. The modal's footnote is that link.
Nothing is deleted, and reversing the hide is four small edits.

Open question for Rhyth: the homepage `#talk-to-us` section is a third
contact surface. Once the modal ships it is arguably redundant, but it
is also where the Hero CTA currently lands. Leave it, or retire it?

## What the boss provides

Nothing new. The two credentials in
`docs/BOOKING-SETUP-FOR-GROWTH.md` are the whole list:

1. The service-account JSON key file.
2. The calendar ID (and whether it is his main calendar or a separate
   "Website bookings" one).

Until those land, the slot step shows its honest fallback ("the open
week is warming up") and the email path still works.

## Optional, not required

revspot fronts its form with a Cloudflare Turnstile check. Ours already
has a honeypot and server-side validation, and the booking write is
server-side only. Turnstile is free and easy to add later if spam ever
appears; it is not needed to ship.
