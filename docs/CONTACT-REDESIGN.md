# /contact-us — GROUND-UP REDESIGN SPEC

> 2026-07-27. Produced by a 9-agent fleet (pattern research, conversion craft,
> SEO/content, codebase forensics, three competing directions, judge, red team)
> then corrected by hand. Read alongside DESIGN.md and docs/SONIC-CODEX.md.
> **Nothing here is built yet — this is the spec awaiting sign-off.**

---

## 0 · THE UNMOVABLE CONSTRAINT (owner's instruction)

The page reuses the EXACT field schema already live in the homepage contact
section (`src/components/CTA.tsx`). Not "similar" — identical. It is a
persona fork with two 7-row paths:

| # | PATH A · established company | PATH B · founder / startup |
|---|---|---|
| 1 | Full Name * | Full Name * |
| 2 | Work Email * | Email * |
| 3 | Company Name * | Phone Number * (country picker, per-country digit validation) |
| 4 | Company Revenue (₹ Cr) * — select | Company Name * |
| 5 | Role / Title * | Company Stage * — select |
| 6 | LinkedIn profile | Role / Title * |
| 7 | Anything we should know? — textarea | LinkedIn profile |

Shared state keys: `name, email, company, role, linkedin, revenue, notes,
countryIso, phone, stage`. Revenue options: `< 100 Cr / 100–1,000 Cr /
1,000–10,000 Cr / 10,000+ Cr`. Stage options: `Just an idea, no code yet /
Building MVP / In pilot or beta / Product live / Scaling post-PMF`.

**Two agent proposals were REJECTED for violating this:** adding a "Prefer not
to say" revenue option, and adding the notes textarea to Path B. Neither
exists on the homepage. Do not reintroduce them.

---

## I · THE DIRECTION: "THE LEDGER"

**Metaphor:** you are not contacting a company, you are **opening a record**.
The page is an intake ledger; the form is the first page of your project's
file; submitting files it and starts a clock.

Chosen over two rivals ("Manifest" — shipping-manifest/tracking-number
framing; and a restraint-first variant) on brand-truth, distinctiveness,
buildability and mobile viability. Grafts taken from Manifest are named in §V.

**Why it works on a CTO with 90 seconds:** it reads as paperwork with
authority rather than marketing. Competitors ship modal overlays, chat
widgets and floating CTAs; a formal ledger inverts the power dynamic and
removes sales-y friction. The close is a specific, dated timeline instead of
a black hole.

**Why it is ours and not generic:** it is the Paper/Ink/Light system taken
literally — the ruled grid IS the paper, the fields ARE the ruling, the
validation lives in the margin like a clerk's annotation. It also draws on
the cross-domain steal bank in SONIC-CODEX §VII.4 (marginalia, ledger rows,
countersignature, filed-record numbering) — conventions absent from web
training data, which is exactly why they read as designed rather than
generated.

---

## II · SECTION ARCHITECTURE

**1 · THE COVER** (≈70svh, not 100 — the form must peek above the fold)
Ruled paper ground (48px rows, 1px `--color-border` at ~10% opacity).
Eyebrow: `INTAKE RECORD` (mono, no № number — numbering is rationed).
H1: **Start your Monday.** (keep; brand-owned, memorable)
Lede carrying the SEO load in the first 30% of DOM, answer-first:
> A fixed-cost two-week sprint plan on your desk in 48 hours, in writing.
> India-based senior engineers read every brief. No SDRs, no handoffs.
Dual path: primary pill `Open the record` (scrolls to form) · quiet link
`Book the first call` (to the week planner). Proof line: latest ship.
**No scroll cue.** (burned pattern; banned)

**2 · THE RECORD** (the form — the page's centre of gravity)
Full spec in §III.

**3 · THE 48 HOURS** (the trust beat)
The existing FortyEightHours strip, rebuilt on the ruled grid: H+0 → H+2 →
H+12 → H+24 → H+36 → H+48, each a ledger row with a checkmark glyph (green,
past) or arrow (peach, upcoming) — the graft from Manifest. The spine
currently barely renders; it becomes a real ruled column rather than a faint
gradient. Peach→green is the only colour narrative: time passing → it's yours.

**4 · THE OPEN WEEK** (booking)
Keeps the planner-grid skeleton built 2026-07-27. Positioned AFTER the form,
not before: research flagged that burying the form under a calendar costs
conversions, and the booking backend is not live yet (needs
`GOOGLE_SA_KEY_JSON` + `BOOKING_CALENDAR_ID`).

**5 · THE CLOSE**
"The plan costs nothing." Kept — it de-risks the last objection. Lavender
appears only as a hairline or seal here, **never as a full-height wash**
(the red team correctly flagged a 15%-viewport lavender background as a
punctuation-law violation).

Sections cut from today's page: the AgreementDraft living-document (its
five invented blanks conflict with the real schema), the lavender-wash hero,
and the dead zones between them.

---

## III · THE FORM AS A DESIGNED OBJECT

**Ground:** the ruled grid. Every input is 48px tall and sits ON a rule, so
the form looks typed onto the page rather than boxed on top of it. No card,
no shadow, no container border.

**The fork, first:** two options presented as a question, not a filter.
`Which record are we opening?` → `An established company` | `A founder
racing a runway`. Selected state = peach ground + ink text. Subtext: "You can
switch. Nothing you've typed is lost." Shared values (name, email, company,
role, linkedin) persist across a switch; path-specific values reset.
`aria-pressed` on both, real `aria-label`s (red team catch).

**Grouping, not stepping.** The conversion research favours multi-step
(13.9% vs 4.5% generic), and the red team called single-scroll a critical
miss. My call: **one page, two labelled blocks** —
`WHO IS FILING` (name, email, company, role) and `WHAT WE'RE BUILDING`
(revenue|phone+stage, linkedin, notes) — with the second block revealing on
first interaction with the first. This buys multi-step's cognitive chunking
without its real costs: no lost state on refresh, no back-navigation bugs, no
progress-bar chrome, and it stays consistent with the homepage form.
*If you want the tested-higher-converting option instead, say so and I will
build true 3-step with sessionStorage persistence — it is roughly a day more
work and adds a state-loss failure mode.*

**Field order (Path B corrected):** name → email → company → stage → phone →
role → linkedin. The agents had phone third; research says contact details
follow company context.

**The margin is the validation channel.** Desktop reserves a right-hand
annotation column. Errors appear there as a clerk's note (red `✗` + ≤4 words,
11px mono) rather than a red-bordered field. Valid optional fields get a
quiet green tick. Mobile collapses the margin and errors move below the field.

**Validation timing:** validate on blur only after first submit attempt, then
live-clear on keystroke. Never validate a field the user has not yet left.
Errors announce via one `aria-live="polite"` region. On failed submit, focus
the first invalid *visible* control (the existing rAF + `offsetParent` pattern
in AgreementDraft already solves the double-mount trap — reuse it).

**Selects:** native `<select>` on mobile (OS picker is better and accessible);
lightly styled native on desktop too. **Do not hand-build a combobox** — the
red team is right that it is an accessibility liability for zero gain here.

**Phone:** reuse the existing `CountryPicker` primitive. Counts as ONE row.

**Submit:** an auto-width pill, sentence case, `Send the brief`. Beside it,
the promise that answers "what happens now": "A senior engineer reads it.
Plan back within 48 hours." Spinner state on submit; explicit failure copy
with the email fallback if the POST fails.

---

## IV · THE CONFIRMATION (the page's real climax)

Not a toast. The record gets **filed**, on the same ruled ground:

```
FILED          27 JUL 2026 · 14:47 IST
INTAKE         2026-07-0847
```
then the timeline redrawn with H+0 ticked green, and one quiet next step:
`Book the kickoff` or `Reply to the email we just sent`.

The intake number is the graft from Manifest — it costs nothing, makes the
submission feel real and trackable, and gives the buyer something to quote in
a follow-up. Put it in the email subject too.

---

## V · GRAFTS AND KILLS (audit trail)

**Grafted from "Manifest":** the checkmark/arrow ticker on the timeline; the
filed-record number and timestamp on the confirmation; the operational
register in the copy ("filed", "record", "reads every entry").

**Killed by the red team, correctly:**
- Manifest's combined `Generate Manifest & Book Your Slot` button — an
  ambiguous dual action that breaks if no slot is chosen. Booking stays a
  separate, later step.
- The live "manifest preview" column — cognitive load, mobile breakpoint
  churn, and a re-render cost for no conversion evidence.
- Every `scale` transform (confirmation checkmark, card expansion). Opacity
  and translate only.
- Scroll cue, em-dashes in copy, per-section № eyebrows, full-height lavender
  wash.

**Killed by me (field-schema violations the agents missed):** "Prefer not to
say" revenue option; notes textarea on Path B.

**Still banned by brand law:** faces, team photos, testimonial cards, live
chat widgets, CSS blur.

---

## VI · SEO / CONTENT

**Title:** `Contact us: fixed-cost sprint plan in 48 hours · TGlobal`
**Meta:** `A one-page sprint plan on your desk in 48 hours, no black hole.
Send the goal, the constraint, and what "shipped" means.`

**Keyword map** (volumes UNVERIFIED — SERP-proxy, not GSC): `fixed cost
software development India`, `AI development agency India`, `hire dedicated
dev team two week sprint`, `product development quote India`. They land in
the H1 lede, the fork copy, and the timeline beats — never stuffed.

**Extractable claim sentences** for AI answer engines, shipped verbatim in
the first 30% of DOM: "48-hour sprint plan turnaround." · "Senior engineers
read every brief." · "Your code, your repo, from day one." · "Fixed price.
No surprise invoices."

**Schema:** ContactPage + BreadcrumbList (both already correct) + **Service
with hasOfferCatalog** (new). Optionally LocalBusiness for the India/IST
signal. **Ship no FAQ or HowTo JSON-LD** — both are dead in 2026.

**Competitive note:** "48 hours" is table-stakes among Indian agencies;
"your repo from day one" appears in only 3 of 15 audited competitors and is
the genuinely differentiating claim. It should be hero-visible.

---

## VII · OPERATIONAL TRUTH GATE (blocks copy, needs the owner)

Do not ship these as written unless they are operationally true:
1. **48-hour plan turnaround** — real, or is it 48–72h?
2. **"A senior engineer reads it"** — always senior first, or is there triage?
3. **"Your repo, day one"** — repo created Monday 00:01 or end of day one?

If any is aspirational, hedge it ("typically within 48 hours"). A broken SLA
on the contact page is worse than a weaker promise.

---

## VIII · IMPLEMENTATION PLAN

**Step 1 — extract the shared field module (no visual change, homepage must
not regress).** `src/lib/contact/` gains: `schema.ts` (FormState type, field
keys, REVENUE_OPTIONS, STAGE_OPTIONS), `validate.ts` (the existing rules,
lifted verbatim), `submit.ts` (Web3Forms POST, honeypot, success/failure).
`CTA.tsx` imports from these and keeps its own presentation. Verified by:
homepage form still submits, validation messages unchanged, preflight clean.

**Step 2 — build the new page** from the shared module: new
`src/components/contact/` components (LedgerRecord, LedgerForm, MarginNote,
FiledConfirmation), rebuilt FortyEightHours, retained OpenWeek.

**Step 3 — delete** AgreementDraft + the old hero/close once the new page is
verified. Not before.

**Must not regress:** SSR/hydration gates (`useMounted`), reduced-motion
parity, failed-submit focus, double-mount duplicate IDs, the booking
graceful-degradation, existing metadata and BreadcrumbList.

**Verification gate:** `npm run preflight`, `npm run sweep -- /contact-us`
(motion on AND off), the hover-crawl for dead interactive states, a real
Firefox pass, and a mocked-submit end-to-end (never fire a live Web3Forms
POST from a test).
