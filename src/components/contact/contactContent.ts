/* /contact-us content bank — single source of truth for every beat.
   ─────────────────────────────────────────────────────────────
   The redesign's copy lives here, not inside components, so a
   wording tweak never touches choreography code. Sources:
   docs/CONTACT-COPY.md v2 (redesign) + DESIGN.md §7.0-7.5
   (v3.2 Open Week + v3.3 ruling + v3.1 refinements).
   Voice test for every line: could a buyer paste it into an
   internal email as a reason to pick us? */

/* ── Meta ──────────────────────────────────────────────────── */
export const META = {
  /* Title will have " · TGlobal" appended by layout template */
  title: "Contact us: start a two-week sprint",
  description:
    "Send three things — the goal, the constraint, what 'shipped' means. A fixed-cost two-week sprint plan back in 48 hours.",
  path: "/contact-us",
} as const;

/* ── № 01 · Hero ───────────────────────────────────────────── */
export const HERO = {
  label: "№ 01 —— YOUR MOVE",
  headlineParts: ["Start your ", "Monday."] as const,
  accentWord: "Monday",
  promise:
    "Sprint plan back on your desk in 48 hours — in writing.",
  lede:
    "Fixed-cost, two-week product sprints. Send three things — the goal, the constraint, what \"shipped\" means — and the sprint plan is on your desk in 48 hours. Code lands in your repo from day one.",
  email: "growth@tglobal.in",
  emailLine:
    "Prefer email? growth@tglobal.in — same 48-hour clock.",
  bookCta: "Book the first call",
  draftCta: "or draft the agreement below",
  proofLine: {
    label: "LATEST SHIP",
    text: "live in 14 days",
    href: "/work",
    // TODO: replace with actual case-study slug once finalized
  },
} as const;

/* ── № 02 · The Agreement (Document) ────────────────────── */
export interface AgreementSegment {
  t: "text" | "blank" | "dates";
  v?: string;
  key?: string;
  placeholder?: string;
}

export const AGREEMENT = {
  docHeader: "TGLOBAL · SPRINT AGREEMENT — DRAFT №1",
  docHeaderRight: "CONFIDENTIAL · 48H TURNAROUND",
  /* Contract prose as an ordered array of segments.
     Blanks render as inputs that feed the document. */
  segments: [
    { t: "text", v: "TGlobal will build " },
    { t: "blank", key: "goal", placeholder: "what should exist in two weeks?" },
    { t: "text", v: " for " },
    { t: "blank", key: "company", placeholder: "your company" },
    { t: "text", v: ", constrained by " },
    { t: "blank", key: "constraint", placeholder: "what's fixed — budget, stack, deadline?" },
    { t: "text", v: ". \"Shipped\" will mean " },
    { t: "blank", key: "shipped", placeholder: "when do you call it live?" },
    { t: "text", v: ". The sprint runs " },
    { t: "dates" },
    { t: "text", v: " at a fixed cost, in your repo from day one — all code, CI/CD, infrastructure, deployed to your accounts. Send this draft — the finished plan is back on " },
    { t: "blank", key: "email", placeholder: "your work email" },
    { t: "text", v: "'s desk within 48 hours." },
  ] as const,
  modeFork: {
    options: [
      { value: "PROJECT", label: "an established company" },
      { value: "STARTUP", label: "a founder racing a runway" },
    ],
  },
  /* Margin question labels (editor's queries on the left). */
  marginQuestions: [
    { num: "01", label: "WHAT SHOULD EXIST IN TWO WEEKS?" },
    { num: "02", label: "YOUR COMPANY" },
    { num: "03", label: "WHAT'S FIXED?" },
    { num: "04", label: "WHEN DO YOU CALL IT LIVE?" },
    { num: "05", label: "YOUR WORK EMAIL" },
  ] as const,
  signatureLabel: "COUNTERSIGNED ·",
  seals: ["48H RE-SCOPE"],
  submitCta: "Countersign & send",
  /* Sits beside the pill: answers "what happens when I press this?"
     at the exact moment the question is asked. */
  submitNote: "A senior engineer reads it. Plan back within 48 hours.",
  successStamp: "RECEIVED · PLAN IN 48H",
  successLine:
    "Received. The 48-hour clock started at {time}. The plan arrives from growth@tglobal.in — reply to it directly.",
  failureLine:
    "That didn't send. Email the three things instead: growth@tglobal.in — same clock.",
} as const;

/* ── № 02B · Open Week (Booking Calendar) ───────────────── */
export const OPEN_WEEK = {
  label: "№ 03 —— BOOK THE FIRST CALL",
  headlineParts: ["The ", " week."] as const,
  accentWord: "open",
  lede: "Live from our calendar. Pick a slot and we will confirm it by email. Filing the record above works just as well.",
  weekLabel: "WEEK OF {date}",
  daysOfWeek: ["MON", "TUE", "WED", "THU", "FRI"] as const,
  timezoneRow:
    "IST (UTC+5:30) · detected",
  confirmCta: "Confirm the call",
  bookedStampPrefix: "BOOKED ·",
  raceMessage: "That slot just went. The week refreshed.",
} as const;

/* ── № 03 · The 48 Hours (What happens after send) ──────── */
export interface HourBeat {
  hour: string;
  bold: string;
  body: string;
  final?: boolean;
  seal?: string;
}

export const HOURS = {
  label: "№ 02 —— AFTER YOU PRESS SEND",
  headlineParts: ["The ", ", in writing."] as const,
  accentWord: "48 hours",
  lede: "No black hole. No SDR sequence. This is the clock we run on.",
  beats: [
    {
      hour: "H+0",
      bold: "Draft lands.",
      body: "Auto-acknowledgement in your inbox within a minute.",
    },
    {
      hour: "H+2",
      bold: "A senior engineer reads it.",
      body: "No handoffs, no SDRs.",
    },
    {
      hour: "H+12",
      bold: "Architecture sketched.",
      body: "Sketch + named risk log.",
    },
    {
      hour: "H+24",
      bold: "Scope cut to a slice.",
      body: "Two-week vertical slice, locked.",
    },
    {
      hour: "H+36",
      bold: "Price fixed. One page.",
      body: "SOW on your desk. No surprises.",
    },
    {
      hour: "H+48",
      bold: "Plan on your desk.",
      body: "Your Monday is open.",
      final: true,
      seal: "PLAN DELIVERED",
    },
  ] as const,
} as const;

/* ── № 04 · The Ledger ────────────────────────────────────── */
export const LEDGER = [
  { label: "EMAIL", value: "growth@tglobal.in" },
  { label: "LINKEDIN", value: "linkedin.com/company/tglobal-digital" },
  { label: "INSTAGRAM", value: "@tglobal_ai" },
  { label: "HOURS", value: "IST (UTC+5:30) · Fridays are demo days." },
] as const;

/* ── № 05 · Terms, Abridged ────────────────────────────────── */
export interface TermAbridged {
  seal: string;
  line: string;
}

export const TERMS_ABRIDGED: readonly TermAbridged[] = [
  {
    seal: "48H RE-SCOPE",
    line: "New scope becomes a new sprint — never a surprise invoice.",
  },
  {
    seal: "YOUR REPO · DAY ONE",
    line: "Repo, infra, and data live in your accounts from day one.",
  },
  {
    seal: "SENIOR-ONLY TEAM",
    line: "The engineers on the first call are the engineers in your repo.",
  },
] as const;

/* ── № 06 · Close ──────────────────────────────────────────── */
export const CLOSE = {
  label: "№ 05 · STILL DECIDING?",
  headlineParts: ["The plan costs ", "nothing", "."] as const,
  accentWord: "nothing",
  body:
    "Worst case: 48 hours from now you hold a one-page sprint plan you can run with any team. Best case: it's live in two Fridays.",
  primaryCta: "Start the intake",
  secondary: {
    text: "Proof in code",
    href: "/work",
  },
} as const;
