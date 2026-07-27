/**
 * Copy bank for /contact-us — "The Ledger".
 * ────────────────────────────────────────────────────────────
 * Voice rules (DESIGN.md §2 + SONIC-CODEX §I): concrete over
 * aspirational, numbers where we have them, no filler verbs
 * ("elevate", "seamless", "unleash"), and NO em-dashes — the single
 * most recognisable AI tell in shipped copy. Periods and commas only.
 *
 * The claims here are operational promises. "48 hours" and "a senior
 * engineer reads it" are load-bearing: if delivery changes, this file
 * changes with it.
 */

export const META = {
  path: "/contact-us",
  title: "Contact us: fixed-cost sprint plan in 48 hours",
  description:
    "A one-page sprint plan on your desk in 48 hours, no black hole. Send the goal, the constraint, and what “shipped” means to you.",
} as const;

export const COVER = {
  /* House headline grammar: ink + ONE Instrument-Serif-italic accent
     run in primary. "Monday." is the accent, as on the old hero.
     Rhyth's 2026-07-27 minimal rulings stripped this page to the
     billboard alone: no eyebrow, no lede, no claims, no email line.
     The commercial copy lives on in META.description and the Service
     schema. */
  headlineBefore: "Start your ",
  accent: "Monday.",
} as const;

export const LEDGER = {
  forkPrompt: "WHICH RECORD ARE WE OPENING?",
  paths: [
    { value: "project", label: "An established company" },
    { value: "startup", label: "A founder racing a runway" },
  ],
  stepTitles: ["WHO IS FILING", "THE COMPANY", "BEFORE WE FILE"],
  labels: {
    name: "Full name",
    email: "Email",
    workEmail: "Work email",
    company: "Company name",
    role: "Role / title",
    revenue: "Company revenue (₹ Cr)",
    stage: "Company stage",
    phone: "Phone number",
    linkedin: "LinkedIn profile",
    notes: "Anything we should know?",
  },
  /* The big pale line on the rule: sample text at writing size,
     swapped for ink the moment the filer types. Never a duplicate of
     the mono label above it. */
  placeholders: {
    name: "Your name",
    email: "you@company.com",
    company: "Your company",
    role: "Founder, CTO, or PM",
    linkedin: "linkedin.com/in/yourprofile",
    notes: "Deadlines, integrations, anything that saves a round trip.",
  },
  beforeFiling:
    "Optional, but they help. A profile tells us who we are building with, and context saves a round trip.",
  back: "Back",
  next: "Continue",
  submit: "File the record",
  filing: "Filing…",
  success: {
    headline: "Filed. The clock is running.",
    body: "Thanks, {name}. Your brief is in the queue and the 48 hours start now, not after a discovery call.",
    beats: [
      { at: "H+0", what: "Record filed. Acknowledgement in your inbox." },
      { at: "H+2", what: "A senior engineer reads it. Not an SDR." },
      { at: "H+24", what: "Scope cut to a two-week vertical slice." },
      { at: "H+48", what: "One-page plan on your desk, fixed price." },
    ],
  reply: "Questions before then? Reply to that email or write to",
  },
} as const;

export const CLOSE = {
  num: "№ 03",
  eyebrow: "STILL DECIDING?",
  headlineParts: ["The plan costs ", "nothing", "."] as const,
  accentWord: "nothing",
  body: "Worst case, 48 hours from now you hold a one-page sprint plan you can run with any team. Best case, it is live in two Fridays.",
  primaryCta: "Open the record",
  secondary: { text: "Proof in code", href: "/work" },
} as const;
