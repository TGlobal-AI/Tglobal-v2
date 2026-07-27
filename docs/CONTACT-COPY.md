# /contact-us copy bank

> **REDESIGN v2 (2026-07-24) — "The Contract Writes Itself" — supersedes the
> Intake Desk sections below** (kept for the C-5 close + metadata + form
> schemas, which remain law). Charter: DESIGN.md §7.0.
>
> **NC-1 contract prose (SSR, blanks = inputs):** "TGlobal will build ⟨what
> should exist in two weeks?⟩ for ⟨your company⟩, constrained by ⟨what's
> fixed — budget, stack, deadline?⟩. 'Shipped' will mean ⟨when do you call
> it live?⟩. The sprint runs MON ⟨computed⟩ → FRI ⟨computed⟩ at a fixed
> cost, in your repo from day one. Send this draft — the finished plan is
> back on ⟨your work email⟩'s desk within 48 hours." Header: `TGLOBAL ·
> SPRINT PLAN — DRAFT №1` / `CONFIDENTIAL · 48H TURNAROUND`. Mode
> checkboxes: `PROJECT — an established company` / `STARTUP — a founder
> racing a runway`. Submit: `Countersign & send` → LAB-03 flourish +
> `RECEIVED · PLAN IN 48H` stamp.
>
> **NC-2 hour-strip beats:** H+0 "Draft lands." (auto-ack in a minute) ·
> H+2 "A senior engineer reads it." (no handoffs, no SDRs) · H+12
> "Architecture sketched." (sketch + named risk log) · H+24 "Scope cut to a
> slice." · H+36 "Price fixed. One page." · H+48 "Plan on your desk. Your
> Monday is open." (green, PLAN DELIVERED seal). Lede: "No black hole. No
> SDR sequence. This is the clock we run on."

# v1 archive — "The Intake Desk"

> Drafted 2026-07-24 alongside DESIGN.md §VII (the /contact-us page spec).
> Earlier Stitch prototypes are reference-only; DESIGN.md is the authority.
> Voice test applied to every line: could a buyer paste it into an internal
> email as a reason to pick us? Answer-first, extractable, 120–180-word
> chunks (GEO laws, DESIGN.md §9). Field schemas for the form come verbatim
> from `CTA.tsx` (Heizen reference) — do not paraphrase those.

## Metadata
- **Title:** `Contact us: start a two-week sprint` (layout appends " · TGlobal")
- **Description:** `Send three things — the goal, the constraint, what
  "shipped" means. A fixed-cost two-week sprint plan back in 48 hours.`
- **Canonical:** `https://tglobal.in/contact-us`
- **Schema:** ContactPage + BreadcrumbList (page) · `contactPoint` with
  `growth@tglobal.in` added to the site-wide Organization (layout.tsx).
  No FAQ, no HowTo (both dead).

## C-1 · Hero — № 01 · YOUR MOVE
- H1: `Start your` **`Monday`**`.` (accent word: Monday, violet italic)
- Answer-first line (SSR, first 30% of page — the AI-citation surface):
  `Two-week fixed-cost product sprints. Send three things — the goal, the
  constraint, what "shipped" means — and the sprint plan is on your desk
  in 48 hours.`
- Direct path (mono, under the lede): `Prefer email? growth@tglobal.in —
  same 48-hour clock.`

## C-2 · The Intake — № 02 · THE INTAKE
Mode fork intro: `Two intakes. Same clock.`
- **Project** — `An established company shipping a product.` (fields:
  CTA.tsx "Project" schema verbatim, incl. Company Revenue ₹ Cr)
- **Startup** — `A founder racing a runway.` (fields: CTA.tsx "Startup"
  schema verbatim, incl. Company Stage)

Steps (one question per screen; ≤5 fields visible; 48px targets):
1. **The goal** — `What should exist in two weeks that doesn't today?`
   placeholder: `Describe the outcome, not the feature list.`
2. **The constraint** — `What's fixed — budget, deadline, stack,
   compliance?` placeholder: `The wall we plan around.`
3. **What "shipped" means** — `When do you call it live?`
   placeholder: `"Real users, real data, on our domain" beats "MVP".`
4. **Your details** — name · work email · phone (CountryPicker) ·
   company + mode-specific field.

Intake sheet (sticky, paper-cream, mono ruled):
- Header: `TGLOBAL · SPRINT INTAKE`
- Empty rows render as dotted rules; answers ink in live.
- Calendar tile: `MON ⟨computed next Monday, e.g. 27 JUL⟩` +
  `sprint plan lands before this Monday`
- Submit seal (on success, /process seal chrome): `RECEIVED · PLAN IN 48H`

Success state: `Received. The 48-hour clock started at ⟨HH:MM⟩. The plan
arrives from growth@tglobal.in — reply to it directly.`
Error state (submit failure): `That didn't send. Email the three things
instead: growth@tglobal.in — same clock.`

## C-3 · Terms, abridged — № 03 · THE FINE PRINT, LARGE
Three seals from `processContent.ts` TERMS, one line each:
- `48H RE-SCOPE` — `New scope becomes a new sprint — never a surprise invoice.`
- `YOUR REPO · DAY ONE` — `Repo, infra, and data live in your accounts from day one.`
- `SENIOR-ONLY TEAM` — `The engineers on the first call are the engineers in your repo.`
Link: `Read all five terms → /process`

## C-4 · Elsewhere — № 04 · THE LEDGER
Mono ruled rows (no icons grid, no map):
- `EMAIL` — `growth@tglobal.in`
- `LINKEDIN` — `linkedin.com/company/tglobal-digital`
- `INSTAGRAM` — `@tglobal_ai`
- `HOURS` — `IST (UTC+5:30) · Fridays are demo days.`

## C-5 · Close — № 05 · NOTHING TO LOSE
Light billboard on the `.lavender-wash` recipe, matching C-1 (bookend rule;
this page runs no WebGL shader — DESIGN.md §1.4 ruling).
- Label: `№ 05 · Still deciding?`
- Headline: `The plan costs` **`nothing`**`.` (accent: nothing)
- Body: `Worst case: 48 hours from now you hold a one-page sprint plan you
  can run with any team. Best case: it's live in two Fridays.`
- Primary CTA: `Start the intake` (scrolls to C-2) ·
  Secondary text link: `Proof in code → /work`

> **Charter amendment (2026-07-24):** DESIGN.md §11 originally specified the
> C-5 close as the "Your Monday is open" billboard. On the contact page that
> line is circular (it's the /process №06 close whose CTA *leads here*), so
> C-5 instead answers the page's own last objection — "is sending worth it?" —
> with the free-plan de-risk. Bookend/light rules unchanged.
