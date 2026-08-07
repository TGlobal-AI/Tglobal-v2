/* /process content bank — single source of truth for every beat.
   ─────────────────────────────────────────────────────────────
   The redesign's copy lives here, not inside components, so a
   wording tweak never touches choreography code. Sources:
   docs/PROCESS-COPY.md (kept lines) + docs/process-redesign-plan.md
   (new beats). Voice test for every line: could a buyer paste it
   into an internal email as a reason to pick us? */

/* ── № 01 · The First Monday ──────────────────────────────── */
export const HERO = {
  eyebrow: "No decks, real code",
  /* Italic serif accent applied to `accent` inside the headline. */
  headlineBefore: "Spec Monday.",
  accent: "Live",
  headlineAfter: "in two Fridays.",
  sub: "Scope. Sprint. Ship. Own. No prototypes that die in a deck. Just working software you actually use.",
  commitLine: "a47e2c1 · Mon 09:14 · one-page SOW locked",
} as const;

/* ── Sprint-day HUD (fixed chrome, desktop) ───────────────── */
export const HUD_DAYS = [
  "MON W1",
  "TUE W1",
  "WED W1",
  "THU W1",
  "FRI W1",
  "MON W2",
  "TUE W2",
  "WED W2",
  "THU W2",
  "FRI W2",
] as const;
export const HUD_FINAL = "MON. Yours.";

/* Fraction band of the Ten-Days section's scroll that carries the
   ten day beats (head/tail breathing room outside it). Shared by
   ProcessTenDays (the stage) and ProcessHUD (the slate) so the
   giant numeral and the HUD can never disagree. */
export const DAY_BAND = { first: 0.08, last: 0.92 } as const;

/* ── № 02 · The Fork ──────────────────────────────────────── */
export const FORK = {
  eyebrow: "Two weeks. Vertical slice. Live.",
  headlineBefore: "We don't bill by the hour. We ship by",
  accent: "Friday.",
  headlineAfter: "",
  laneLeft: "Typical agency",
  laneRight: "TGlobal. Code lands in your repo",
  /* Six moments per lane — same escalation as the approved table:
     speed → cadence → artifact → economics → independence → aftercare. */
  rows: [
    {
      label: "Discovery",
      agency: "Six-week discovery. A 40-slide deck. A kickoff meeting.",
      tglobal: "Tuesday intake. Wednesday code starts. Friday demo.",
    },
    {
      label: "Cadence",
      agency: "Quarterly releases. If on schedule. If nothing breaks.",
      tglobal: "Two weeks. Vertical slice. Production Friday.",
    },
    {
      label: "Artifact",
      agency: "60 slides of design before a line of code.",
      tglobal: "Wireframe. Code. Shipped. All in two weeks.",
    },
    {
      label: "Pricing",
      agency: "Time and materials. $250/hour. Scope? Negotiable.",
      tglobal: "Fixed sprint cost. Fixed deadline. Fixed scope. Done.",
    },
    {
      label: "Ownership",
      agency: "They own the code. You get a license.",
      tglobal: "Own your code. Own your deployment. Own your future.",
    },
    {
      label: "On-call",
      agency: "Support ends at deployment. Post-launch is your problem.",
      tglobal: "Friday deploy. Sunday on-call. Two weeks of guardrails.",
    },
  ],
  laneLeftExit: "Week 6: discovery deck approved.",
  laneRightExit: "LIVE",
} as const;

/* ── № 03 · Ten Days, One Scroll ──────────────────────────── */
export const TEN_DAYS = {
  eyebrow: "Ten days. One shipping week.",
  headlineBefore: "Monday spec locks. Friday",
  accent: "ships.",
  headlineAfter: "",
} as const;

/* Five steps become chapter markers along the ten days —
   dayFrom/dayTo are 0-based indices into DAYS. */
export const CHAPTERS = [
  { label: "Scope it", dayFrom: 0, dayTo: 0 },
  { label: "Wire it up", dayFrom: 1, dayTo: 2 },
  { label: "Ship in cycles", dayFrom: 3, dayTo: 6 },
  { label: "Go live", dayFrom: 7, dayTo: 8 },
  { label: "Own it", dayFrom: 9, dayTo: 9 },
] as const;

export interface SprintDay {
  readonly code: (typeof HUD_DAYS)[number];
  readonly num: string;
  readonly focus: string;
  /* What this day adds to the structure on stage. */
  readonly layer: string;
  readonly friday?: boolean;
}

export const DAYS: readonly SprintDay[] = [
  {
    code: "MON W1",
    num: "01",
    focus: "Spec. Tickets. Branches. No flux.",
    layer: "Foundation poured",
  },
  {
    code: "TUE W1",
    num: "02",
    focus: "Tuesday's parallel push. API. UI. No wait.",
    layer: "Pipes connected",
  },
  {
    code: "WED W1",
    num: "03",
    focus: "Tests green. Async posted. Momentum builds.",
    layer: "Frame raised",
  },
  {
    code: "THU W1",
    num: "04",
    focus: "Thursday hard stop. Scope locked or shifted.",
    layer: "Walls set",
  },
  {
    code: "FRI W1",
    num: "05",
    focus: "Staging. Demo. Recorded. Next week: harden and ship.",
    layer: "First light on",
    friday: true,
  },
  {
    code: "MON W2",
    num: "06",
    focus: "Edge cases. Performance. Telemetry hooks added.",
    layer: "Wiring hardened",
  },
  {
    code: "TUE W2",
    num: "07",
    focus: "Code review. Coverage. Quality gates locked.",
    layer: "Inspection passed",
  },
  {
    code: "WED W2",
    num: "08",
    focus: "Docs written. Runbook updated. Bug bash.",
    layer: "Manuals shelved",
  },
  {
    code: "THU W2",
    num: "09",
    focus: "Deploy Thursday. Feature flag controls ramp. Safe.",
    layer: "Keys cut",
  },
  {
    code: "FRI W2",
    num: "10",
    focus: "Live. Reviewed. Repeat.",
    layer: "Doors open",
    friday: true,
  },
] as const;

/* ── № 04 · What You'll Own ───────────────────────────────── */
export const OWNERSHIP = {
  eyebrow: "Ownership transfer, made literal",
  headlineBefore: "Not our outputs. Your",
  accent: "assets.",
  headlineAfter: "",
  sub: "Everything lands in your repo, your cloud, your dashboards, dealt across the table before the sprint ends.",
} as const;

export interface OwnedArtifact {
  readonly kind: string;
  readonly title: string;
  readonly lines: readonly string[];
  /* Tools appear as one quiet line inside the artifact —
     never as a section of their own. */
  readonly toolLine?: string;
}

export const ARTIFACTS: readonly OwnedArtifact[] = [
  {
    kind: "SOW",
    title: "One-page statement of work",
    lines: ["Fixed cost. Fixed deadline. Fixed scope.", "Risk log, named and priced."],
  },
  {
    kind: "REPO",
    title: "The repository itself",
    lines: ["Your org from the first commit.", "CI green before the first demo."],
    toolLine: "TypeScript · Postgres · Vercel",
  },
  {
    kind: "DEMO",
    title: "Friday demo, recorded",
    lines: ["Five minutes. Real data.", "Sent before you ask."],
  },
  {
    kind: "ADR",
    title: "Architecture decision records",
    lines: ["Why Postgres, in writing.", "Every tradeoff, dated and signed."],
    toolLine: "Postgres · Node · feature flags",
  },
  {
    kind: "DASH",
    title: "Observability dashboard",
    lines: ["Errors, latency, cost. One screen.", "Alerts wired to your phone, not ours."],
    toolLine: "Datadog · Sentry",
  },
  {
    kind: "RUNBOOK",
    title: "The runbook",
    lines: ["Deploy, rollback, on-call. Documented.", "Your team runs it without us."],
  },
] as const;

/* ── № 05 · The Terms ─────────────────────────────────────── */
export const TERMS_HEAD = {
  eyebrow: "Objections, answered in writing",
  headlineBefore: "The",
  accent: "terms",
  headlineAfter: "we put our name on.",
} as const;

export interface TermClause {
  readonly q: string;
  readonly a: string;
  readonly seal: string;
}

export const TERMS: readonly TermClause[] = [
  {
    q: "What if scope creeps?",
    a: "The SOW is one page and the cost is fixed. New scope becomes a new sprint, never a surprise invoice. Any re-scope lands back on your desk within 48 hours.",
    seal: "48H RE-SCOPE",
  },
  {
    q: "Is this AI-generated code I can't trust?",
    a: "AI writes the first draft; senior engineers review, test, and sign every merge. Nothing reaches production without a green pipeline and a human name on the review.",
    seal: "REVIEWED · TESTED · SIGNED",
  },
  {
    q: "Who actually builds it?",
    a: "The engineers on the first call are the engineers in your repo. No handoff to a bench. Same names, both weeks.",
    seal: "SENIOR-ONLY TEAM",
  },
  {
    q: "Who owns the code?",
    a: "You do. Repo, infrastructure, and data sit in your accounts from day one. If we disappear on day eleven, you lose nothing.",
    seal: "YOUR REPO · DAY ONE",
  },
  {
    q: "What happens after launch?",
    a: "Friday deploy, Sunday on-call, two weeks of guardrails. Included, not billed. Keep us on the same fixed sprint terms, or take the runbook and go solo.",
    seal: "ON-CALL THROUGH RAMP",
  },
] as const;

/* ── № 06 · Your Monday Is Open ───────────────────────────── */
export const BILLBOARD = {
  label: "№ 06 · Your move",
  headlineBefore: "Your",
  accent: "Monday",
  headlineAfter: "is open.",
  body: "Send three things. The goal, the constraint, and what “shipped” means to you. Sprint plan back in 48 hours.",
  primaryCta: "Ship it now",
  primaryHref: "#book-a-call",
  secondaryCta: "Proof in code",
  secondaryHref: "/work",
} as const;
