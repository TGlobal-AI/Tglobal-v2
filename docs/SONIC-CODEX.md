# THE SONIC CODEX — Design Intelligence for TGlobal

> My working thinking-domain for every design decision on this repo. Read before
> any design phase; update after any ruling. Built 2026-07-25 from a 6-agent
> research fleet (media elevation, anti-default catalog, pairing intuition,
> studio process craft, repo application, adversarial critique) + the anti-slop
> production framework. Sources cited inline; full agent reports were session
> artifacts — this document is the surviving synthesis.

---

## 0 · THE SPINE (five load-bearing findings)

1. **AI convergence is a training-distribution problem, not a taste problem.**
   Models reach for the most common pattern in the corpus (Inter, violet
   gradients, three-card grids, centered heroes) whenever unconstrained. The fix
   is never "better prompting" — it is **intentional constraint before
   generation**. (prg.sh on the Tailwind indigo-500 loop; impeccable.style/slop)
2. **Constraint before code.** Lock tokens, fonts, palette caps, motion rules,
   and *banned* patterns in DESIGN.md before any pixels are generated. The AI
   executes within constraints; it never invents them.
3. **Material metaphor is the coherence engine.** Derive type, color, motion,
   and texture FROM one named material (ours: Paper/Ink/Light) — never from
   trends. Every choice must survive the question "does paper do this?"
   Paper doesn't blur. Paper's opacity changes with light. Ink bleeds once.
4. **Phases have gates, and gates end debates.** Problem → Direction →
   Exploration → Critique → Spec → Prototype → Polish; each has one decision
   gate. Time-box *inside* gates, never across them. (Linear, Work & Co, Vercel)
5. **Purpose or delete.** Every technique, asset, and animation must answer, in
   one written sentence, what user job it serves (navigate / communicate voice /
   reduce load / answer a question). "It looks cool" fails. This is the final
   filter before ship.

---

## I · THE ANTI-DEFAULT DISCIPLINE

### The burned-tells table (using these now reads as AI even when intentional)

| Tell | Status | Our exposure | Verdict |
|---|---|---|---|
| Inter / Geist / Space Grotesk default | Burned | None (Albert Sans) | Clear |
| **Instrument Serif italic accents** | **Burned by 2026** — impeccable.style names it outright | **Every headline, both pages** | ⚠ PENDING RULING: swap serif or move to same-family emphasis (weight/italic of Albert Sans). Pairing *logic* (x-height match, contrast axis) was sound; the *font* is the liability. |
| Violet/purple gradients | Burned | Violet is our brand, but held by punctuation law + washes | Defensible — keep executing with discipline; never gradient text, never ambient glow |
| Section-number mono eyebrows (`№ 03`) | Burned pattern | Every section | ⚠ Ration to ~1 per 3 sections; keep only where load-bearing (hero, HUD) |
| Em-dash in visible copy | #1 LLM writing tell | 33 instances | Purge → periods/commas (wave 1) |
| Middle-dot separator chains | Tell when >1 per line | 34 instances | Ration: max 1 per line, metadata only |
| Scroll cues ("Scroll —") | Banned | Both heroes | Delete (wave 1) |
| Version stamps (`v1.0.0`) | CLI fixture, not marketing content | Hero pill | Drop the version, keep "LIVE IN PRODUCTION" |
| Custom cursor | Dated, a11y/perf hostile | Site-wide | Recommend removal |
| Fade-up-on-scroll everywhere | Burned | We scrub state changes instead | Clear — keep scroll-as-time, never entrance-AOS |
| Three equal feature cards | Burned | None | Clear |
| Cards-inside-cards | Burned | None (rules are furniture) | Clear |
| Cream+brass premium palette | Burned | Paper cream is ground, not costume | Watch: pair cream only with our violet system, never brass |
| All-caps body text | Never | Labels only, ≤4 words | Clear — keep discipline |
| Grain overlays by reflex | Burned when per-card | One fixed FilmGrain layer | Acceptable — fixed, pointer-events-none, once |

### Counter-move principles
- **Hierarchy jumps of 1.5–2×** between type steps, never the flat 1.25 Tailwind ladder.
- **Vary weight for hierarchy before varying size.** Same face at 200/400/700 reads as one system.
- **Borderless surfaces first**: spacing and background shifts organize; borders are only for objects and interactive affordances (this is already our "rules are furniture" law — keep it).
- **Copy: concrete over aspirational.** Numbers, verbs, specific claims. Never "Elevate / Seamless / Unleash". One purpose per text element.
- **Line length**: ≤80ch desktop, ≤45ch mobile, paragraph breaks ≤150 words (critique gap #5 — now law).
- **Motion**: `ease-out` families only; bounce/elastic is dated; every ScrollTrigger needs its one-sentence purpose.

### Distinctive vs. different-for-its-own-sake
Distinctiveness = deliberate constraint executed coherently, not weirdness.
Commit to a direction → lock it → execute tightly. "Loud but incoherent" and
"coherent but burned" are the two failure modes; the narrow path between them is
a named direction that isn't in the model distribution.

---

## II · THE INTUITION LAYER (what goes with what, and why)

### Type pairing — the five contrast axes
A pairing sings when it contrasts on 2–3 axes and agrees on the rest:
**structure** (serif/sans — one decorative, one neutral) · **weight** (≥2 steps
apart) · **width** (normal + condensed/mono tension) · **era/temperature**
(deliberate story, not accident) · **x-height** (must roughly match or the
smaller face reads like a typo).

Non-burned pairings worth knowing (2026): Neue Montreal + Editorial New
(sophisticated minimal) · Hatton + NM Mono (delicate/technical) · Right Grotesk
+ Right Serif Mono (grounded technical) · Gambetta + Questrial (luxury
editorial, free via Fontshare) · Bitter + Source Sans (long-form editorial).
Emphasis inside a headline: prefer **italic/bold of the same family**;
mixed-family accent words are now the recognizable AI move.

### Color — derivation, not selection
1. Derive from **subject matter and material**, never trend palettes: our white
   = paper, near-black = ink, violet = editorial punctuation tradition.
2. **Saturation bands**: accents 60–70%+ (tiny doses), secondary 40–50%,
   grounds/neutrals 20–30%. Pure gray #808080 anywhere = no thought.
3. **Editorial 60/30/10**: 60% reading space (paper+ink), 30% supporting washes
   and hairlines, 10% accent punctuation. Accents punctuate, never dominate.
4. Warm neutrals signal intention in 2026; cool gray reads as 2010s default —
   but a *chosen* cool system beats a timid warm one. Choose; don't drift.
5. Use OKLCH when building ramps (perceptual lightness holds across steps).

### Motion — personality table (ours: Calm Editorial)
| Personality | Easing | Duration | Choreography |
|---|---|---|---|
| **Calm editorial (US)** | `power2.out` / `power1.out`, house `cubic-bezier(0.22,1,0.36,1)` | 600–800ms page, 300–400ms micro | opacity-first, scroll-scrubbed state (never entrance AOS), 50ms stagger |
| Kinetic agency | `back.out`, overshoot | 300–500ms | simultaneous multi-element, anticipation |
| Precise engineering | linear / steps() | 200–300ms | synchronized, no bounce |
| Luxury | `power1.inOut` | 1000–1200ms | single-element, slow reveals |
Springs (framer): calm = `stiffness 100 / damping 20`. Never mix personalities
on one page.

### Texture/material coherence
One material system per site. Paper grain (ours, ≤2% fixed layer) OR glass OR
flat — never mixed metaphors on a page. Texture without intent = default
pattern, not craft. Breakers: ice-glass on warm brand; grain on every card;
blur on a paper site (paper doesn't blur — and Firefox agrees).

### The 60-second "does this go together?" check
Two faces max (+mono annotation) · ≥2-weight contrast · x-heights harmonious ·
dominant color neutral, accent <10% of page · one easing personality · one
material metaphor · every choice traceable to it → if any answer needs a
paragraph to justify, the answer is no.

---

## III · MEDIA ELEVATION (images, video, loops — purpose or delete)

### The rule
Max **3 distinct techniques per page** (instances of one technique count once).
Each must pass: narrative purpose · brand-consistent treatment · reduced-motion
safe · <2–3s added load · Firefox parity · mobile degrade · alt/contrast intact.

### Techniques that fit a Paper/Ink/Light system (shortlist from 18 researched)
- **Duotone + grain treatment** — unifies any photography into the system
  (lavender/ink duotone, 1–2% grain, 40–60KB WebP). The gateway to using real
  imagery without breaking material coherence.
- **Scroll-scrubbed frame sequences** — scroll = time is already our law; a
  baked AVIF/WebP sequence (≤40KB/frame, lazy-chunked, final-frame static
  fallback) is the premium version of what we do with SVG.
- **Video-in-type mask** — SVG text mask over a small H.265 loop; "the word
  contains the story." One per site maximum.
- **Hover video reels** — for /work case cards only; load on hover, 5s, muted.
- **Baked paper texture** — scanned/generated, baked to WebP (never live
  feTurbulence animation — Firefox jitters; never CSS blur — Firefox law).
- **Dither/scanned tactile artifacts** — 2026's "evidence of human hands"
  counter-move to AI smoothness; fits printed-matter language.
- **Generative marks baked to SVG** — deterministic (SSR law), seeded, never
  Math.random at render.

### Format law (2026)
Images: AVIF hero → WebP default → JPEG legacy, via `<picture>`.
Video: H.265 MP4 (+H.264 fallback; Firefox needs the fallback). Micro-loops:
Lottie (20–50KB, manual reduced-motion gate — it does NOT auto-respect it).
Ambient loops: animated WebP. **GIF is deprecated — never ship one.**
Reduced-motion: parallax/scrub/WebGL gate OFF entirely; Lottie/GSAP/video need
manual gates; static treatments need none.

### Typographic sites stay rich without photos via
generative diagrams as heroes (our Cutaway IS this) · printed-matter artifacts
(folios, dimension marks, margin rules) · mono annotation density · tactile
rules/underlines. Adding media to a working typographic system is optional —
**depth within the medium beats imported imagery**.

---

## IV · THE DESIGN PHASE (how we run it, solo + AI)

**Gate sequence** (time-box inside, never across):
1. **Problem** — job, broken thing, success metric written down. Gate: worth solving?
2. **Direction** — references annotated with the *principle extracted* (steal the
   WHY, then retire the reference); 3 directions (safe / bold / balanced); one
   chosen. Gate: direction locked? → DESIGN.md amended BEFORE pixels.
3. **Exploration** — parallel independent takes (my version of MetaLab's
   Tarantino: N agent/Stitch variants of the same brief, then mine them).
4. **Critique** — structured, not vibes: **squint test** (hierarchy readable
   blurred?), **first-5-seconds read** (what is this page for?), SQUACK notes
   (Suggestion/Question/Unsure/Acknowledge/Critique/Keep-kill), adversarial
   hats (designer → user → skeptic → decide; triage Fix/Note/Reject and log
   the rejects so they stay rejected).
5. **Spec** — every reachable state incl. empty/error/loading/timeout/fallback
   (edge-case matrix per content region); copy locked in parallel, never after.
6. **Prototype** — motion risk goes to code prototypes early (our Playwright
   frame-capture loop); mocks only for direction.
7. **Polish** — preserve settled direction; fix defects; absorb no new scope.
   Gate: reduced-motion parity shot-for-shot; real-Firefox pass; a11y keyboard
   walk; then done means done.

**Reduced-motion parity is a design gate, not a QA chore**: if the page
communicates less with motion off, the motion was carrying information it had
no right to carry alone.

---

## V · TGLOBAL APPLICATION (current verdicts)

### Inventory
Distinctive, content-driven (protect these): Quarter Collapse hero · Fork
dual-rate lanes + splitting seam · Cutaway building · Trajectories table ·
Terms seals · Billboard bloom. Costume-leaning (typography doing all the work):
HUD chrome, Agreement sheet, 48-Hours strip, OpenWeek grid, ContactClose.

### Ranked interventions (from the application agent; my concurrence noted)
**Tier 1 — ship-now, no rulings needed:** A-1 OG backdrops + A-2 hero shader
fallback (both fully scripted in AI-MEDIA-SCRIPTS.md) · HUD Friday micro-pulse ·
Ownership card dot-grid watermark + landing shadow.
**Tier 2:** Cutaway dimension marks + breathing plot-dot · Fork strike depth
(check warm-color budget first) · 48-Hours step-wise segments + scrubbed "now"
marker · Agreement sheet as true paper artifact (margin rule, folio, cream
ground).
**Tier 3 (needs rulings/blockers):** B-1 "First Monday" frame sequence — fully
scripted, unassigned; best fit /work case headers, NOT /process (saturated) —
needs a DESIGN.md amendment naming its page · OpenWeek planner-grid craft
(needs live booking credentials).

### Restraint cases (add nothing here)
SectionNav dots · HUD stays monumental text · nothing animates while the
Agreement inks · mobile flow glyphs stay static · one red seal max · no CSS
blur anywhere, ever.

### Open rulings for Rhyth
1. Wave 1 de-telling (em-dashes, scroll cues, version stamp, dot rationing, cursor).
2. Wave 2 serif ruling (drop mixed-family emphasis vs. swap the serif) — mock in Stitch first.
3. Wave 3 eyebrow rationing (keep № where load-bearing only).
4. B-1 sequence page assignment.

---

## VI · KNOWN EDGES (critique-flagged gaps — flag when relevant)

Responsive type scaling mechanics (use Utopia-style fluid scales; scale
exponentially, not linearly) · animation concurrency budget (profile mid-tier
Android; 3+ concurrent scrub techniques = jank risk; GSAP and framer must not
fight over one element) · colorblind simulation (green YOURS chips + red seals
need non-color redundancy — they have text, keep it that way) · keyboard/SR
parity for scroll narratives (aria-describedby narration pattern from the
Cutaway is the house solution — reuse it) · asset naming
(`og-{page}` / `format-purpose-v#`) · this codex is Latin-script scoped;
CJK/RTL work needs its own pairing research · dark mode: the Paper system is
deliberately light-locked (print-emulating editorial is the legitimate
exception to dual-mode law — recorded as a decision, not an omission).

---

## Sources (load-bearing)
impeccable.style/slop · prg.sh purple-gradient post-mortem · Together AI
Hallmark writeups · fontfabric 2026 type trends · Pangram Pangram pairing
journal · GSAP easing docs · Linear Method (design projects) · Work & Co
process · Vercel "teaching agents product design" · MetaLab Tarantino ·
uxtigers design-crit · Rive vs Figma Motion · GoDaddy/Studio1 2026 trend
reports · caniuse/format support tables (AVIF/WebP/H.265, July 2026).

---

# PART VII · THE REMIX ENGINE (steal in bulk, merge, digest)

Extends narrative-mechanics-lab.md's single-steal workflow (find → autopsy →
name the job → twist → registry → gate) to bulk harvesting and merging.
Full protocol details: session research 2026-07-25; this is the operating core.

## VII.1 The merge protocols (pick one per attempt)
1. **Bisociation bridge** — name Matrix A's job and Matrix B's job, find the
   tension point, then the ONE bridging concept that satisfies both. Test: if
   the design still works with one frame removed, bisociation failed.
2. **Morphological box + CCA** — rows = narrative jobs (pacing, focus, time,
   weight, ownership), columns = harvested mechanics; draw paths, then
   Cross-Consistency-Assess: strike paths whose cells contradict affordances,
   exceed their job's mechanical cost, or violate reduced-motion parity.
   Expect to kill 70–90% of paths; survivors are candidates, not Frankensteins.
3. **SCAMPER forcing** — run one mechanic through Substitute / Combine / Adapt /
   Modify / Put-to-other-use / Eliminate / Reverse; keep the 2–3 least obvious.
4. **Forced connection** — pick 2 harvested mechanics at random; design one
   pattern that satisfies BOTH jobs while using NEITHER literally. Generation
   tool only — most outputs die, that's fine.
5. **Influence stacking** — layer the source references visually; where 3+
   sources already converge (timing, tone, affordance), merging there is
   pre-legitimized. This is how title-sequence designers work.

## VII.2 The digestion test (invention vs collage)
A merge is DIGESTED when: removing either source collapses it · the user
perceives ONE thing, not layered mechanics · the original tension is still
felt (not smoothed away) · the reduced-motion version solves the same job ·
you can name the reusable protocol it created. Nine-point checklist in the
lab doc; the killer question: "why do these two ideas, combined, unlock
something neither could alone?"

## VII.3 Frankenstein guardrails
Max TWO narrative jobs per merge · one mechanic per job (no redundant
double-solves) · one primary metaphor, one accent, never three · affordance
must match visual language (scroll-driven things look passive, clickable
things look active) · if over-polishing erased the tension, restore the
rough edge.

## VII.4 The cross-domain steal bank (AI has no distribution here)
Highest-value unstolen conventions, mapped to our metaphor:
- **Print**: marginalia (owner initials/status in the gutter, mono 80%),
  folio micro-footer ("DAY 5/10 · SECTION · 43%"), dropcap day-initials.
- **Architecture** (cutaway already ours): material hatching to stratify
  time (solid=done, diagonal=current, cross=future), dimension-line leader
  callouts, title-block metadata placards.
- **Film titles**: symbol-as-condensed-narrative (one mark that splits into
  14 day-segments and refolds), type-as-actor (letters arriving with the
  day's rhythm), temporal montage (the "before the sprint" compression).
- **Game UI**: diegetic status (APPROVED as a physically stamped object in
  the flow, never a floating badge — our seals already gesture here),
  checkpoint snapshots (Fridays as save points with state views).
- **Cartography**: route waypoints with handoff labels on segments,
  persistent legend-as-filter.
- **Music notation**: rests as INTENTIONAL gaps (buffer time made visible),
  crescendo marks on workload curves, time-signature day headers (8/5).
- **Legal documents** (seals already ours): countersignature cascades with
  timestamps ("K✓ 08:30 → M✓ 14:00"), CC chains, redaction bars for
  confidential case-study numbers, witness lines.
- **Timetables**: Marey diagrams (time × person, slope = speed, crossings =
  handoffs — possibly the single most "ours" unused convention), punch-card
  presence grids.
Why these win: non-interactive aesthetics, silence-as-content, physical
fidelity, and temporal non-linearity are all systematically ABSENT from web
training data.

## VII.5 The fresh harvest (2025–26, merge-grade material)
LOW-saturation keepers: tracking/letter-spacing expansion on scroll ·
Physics2D text cascade (chaos→order) · variable-font weight climb (Mon 400 →
Fri 700) · scroll-velocity-responsive shader (Ten Years Away pattern) ·
inertia dot grid · custom ease library as brand voice (Monday-slow entrance
ease, Friday-overshoot exit ease) · line-height breathing. MED (usable with
a strong twist): SVG map + marker route, mask-grid reveals, scroll-linked
chronology, 3D paper meshes (r3f). BURNED (ingredient-only, never the
invention): DrawSVG line-drawing intros, MorphSVG icons, page-flip 3D,
scroll-triggered modals.

## VII.6 Registered merge candidates (PENDING Rhyth's ruling — not built)
- **MERGE-01 · The Timetable of Ten Days** — Marey diagram × our HUD clock ×
  route waypoints: a time×lane diagram where design/build/ship lanes slope
  through the ten days, crossings stamped as handoffs. Candidate page: /work
  case-study anatomy or a №03 flow-mode upgrade.
- **MERGE-02 · The Countersign Cascade** — legal countersignature chain ×
  checkpoint snapshots × our seals: deliverable rows accumulate timestamped
  initials as scroll passes Fridays; final row is the client's empty line
  (the /contact-us bridge). Candidate: №04 tally upgrade or 48-Hours strip.
- **MERGE-03 · The Weight of the Week** — variable-font weight climb ×
  crescendo notation × HUD: day numerals gain weight through the sprint,
  a crescendo hairline swelling beneath; Friday lands at 700 with the seal.
  Candidate: №03 day numerals (needs perf check: variable font axis anim).
All three must pass the digestion checklist + DESIGN.md §4.2.8 registry
amendment before any build.

---

# PART VIII · INTERACTION GRAMMAR + ANIMATION LANDSCAPE

## VIII.1 The interaction inventory (every element covers these or documents why not)
hover · focus-visible · active/press · disabled · loading · success · error ·
touch-tap. House values: hover 200–300ms house-ease; press scale 0.97–0.99 at
80–120ms; focus ring always (our .focus-ring); loading = skeleton matching
final shape; touch degrades hover to tap-state, never to nothing.

## VIII.2 Hover grammar for Calm Editorial (sanctioned set)
Primary: **underline draw** (links, 150–200ms) · **mono-label swap** (a quiet
annotation appears — ours) · **ink-in** (color soft→full) · **icon nudge**
(≤4px translate) · **card lift** (−4 to −6px + tinted shadow, objects only) ·
**fill sweep** (CTAs, origin-left). Rationed: magnetic pull (MagneticPill
exists — keep ≤2 per page, MotionValues only) · image reveal (work cards) ·
letter stagger (one headline per page max). Banned for us: spotlight borders
(glow law), border rotate, scale+rotate combos (not our personality).
Every interactive element gets SOMETHING from the primary set — a dead
hover on an interactive element is a bug, not a style choice.

## VIII.3 Cursor verdict
Custom cursors are burned (a11y/perf + AI-tell consensus across all three
research sources). Replacement grammar: native cursor + ELEMENT response
(the thing under the pointer reacts, not the pointer itself). Our
CustomCursor.tsx is scheduled for removal in wave 1 — cursor-attached
previews/labels die with it.

## VIII.4 The 2D/3D decision tree (condensed)
Scrub/pin narrative → GSAP ScrollTrigger. Component state/route motion →
framer (Motion). Stateless parallax/fades → CSS scroll-driven (Firefox still
behind flag July 2026 — polyfill or GSAP fallback; keep our no-reliance law).
Designer-authored micro-anim → Lottie (manual reduced-motion gate) or Rive
(state machines). Particles/generative → canvas/Pixi. True 3D → r3f, hero
only, ssr:false, lazy, static-WebP fallback; ~220KB — needs a ruling, never a
default. NEVER: GSAP + framer on the same element; transforms on a pin
wrapper (PageTransition law); View Transitions + GSAP pins.
Perf budgets: desktop 16ms/frame; mobile 5–10 concurrent tweens, transforms/
opacity only; LCP <2.5s desktop / <3s mobile; CLS <0.1; profile scrub FPS on
mid-Android before shipping any new mechanic.

## VIII.5 The 3D-for-paper doctrine
3D earns a place ONLY as paper physics (fold, page-weight, sheet drape) or
subtle displacement — never floating geometry, never tech-demo orbits. If a
2D SVG can tell the same story (our Cutaway proves it usually can), 2D wins.

---

# PART IX-A · CORRECTIONS (2026-07-27 re-verification)

The 2026-07-25 ledger below was produced by a hover-crawl whose methodology
was too loose. Re-verified with reachability checks + natural scrolling.
**Audit methodology law, learned the hard way:** never trust an instant
jump-scroll on a page with sticky pins and Lenis — the layout has not settled,
IntersectionObservers have not fired, and measured elements drift out from
under the pointer. Scroll incrementally, verify `elementFromPoint` hits the
target, and re-test any finding before acting on it.

FALSE ALARMS (do not re-raise):
- **№05 Terms "renders as a void"** — WRONG. Natural scroll gives 5/5 clauses
  visible. The `.process-seal` scroll-timeline is correctly double-guarded
  (`@supports` + `prefers-reduced-motion: no-preference`) with an inline
  resting transform, so Firefox lands on the set seal. Verified 2026-07-27.
- **Social icons / footer links / "Proof in code" dead on /process** — WRONG.
  All respond; the crawl measured them mid-Lenis-drift. Verified in isolation.
- **SectionNav dots "dead"** — the crawl was blind to `::before`; they respond.
- (Fleet 2026-07-27 also claimed the Cutaway was unbuilt skeleton code and the
  Terms Firefox guard was missing. Both FALSE — agents hallucinating against
  stale context. Verify agent claims against the code before acting.)

REAL, AND NOW FIXED (2026-07-27):
- Persona chips + all five form inputs: hover ink-in + press feedback added.
- Current-page navbar link: hover was a genuine no-op (already violet +
  underlined); now thickens the rule via scaleY.
- Footer brand logo: opacity hover added.
- SectionNav: 8px buttons failed WCAG 2.5.8 on both size and the spacing
  exception → 28×28 hit area, 8px visual dot via `::before`.
- OpenWeek fallback: the undesigned void is now a real MON–FRI planner
  skeleton (dated columns, empty slot rules, honest "warming up" line).
- Submit button: was a full-width mono-uppercase slab → auto-width pill,
  sentence-case, with a spinner state and a note answering "what happens next".
- Form column: unframed next to the crafted sheet → framed as an equal object.

INK CHOREOGRAPHY — REBUILT (2026-07-27):
The centrepiece mechanic was diffuse for two concrete reasons, both fixed:
(1) the reveal delay was `segmentIndex * 0.05`, so leaving the LAST field
bought ~0.55s of dead air before its answer appeared — the lag with no cause
was the "five unrelated flickers" feeling. Delay is now the blank's ordinal
*within its own field*, so ink starts the instant you leave a field and a
two-blank field writes as one continuous stroke. (2) the clip ran
bottom-to-top (`inset(0 0 100% 0)`), a UI wipe; it now runs left-to-right at
0.5s — the way a hand writes. Added the missing climax: on success the
company name strokes onto the dotted line in Instrument Serif italic
(0.6s, 180ms after the press settles, before the RECEIVED seal), and the
mobile folio counter turns green at 5/5. Verified end-to-end with the
submission intercepted — never fire a real Web3Forms POST from a test.

FOOTER ANCHORS — FIXED (2026-07-27):
Six footer links used bare `#problem` / `#how-it-works` / `#services` /
`#capabilities` / `#faq`; those sections live on the homepage, so on
/process and /contact-us the hash resolved against the current page and the
link silently did nothing. Now `/#anchor`, matching the navbar's existing
convention. No client-component conversion was needed: PinAwareAnchorScroll
already intercepts `/path#hash` whose pathname matches the current one, so
the homepage keeps its pin-aware Lenis scroll while other pages navigate
home and land on the section. BrandMark went `#top` → `/` (as a next/link
`<Link>`, or `@next/next/no-html-link-for-pages` errors).
**Dev-testing note:** cold Next routes take longer to compile than a 3–5s
Playwright wait, which reads exactly like a broken link. Warm every target
route with curl before asserting that navigation failed.

REACT RENDER ERROR — ROOT-CAUSED AND FIXED (2026-07-27):
"Cannot update a component (CutawayBuilding) while rendering a different
component (ProcessTenDays)." Cause: `activeDay` is a `useTransform` derived
from the parent's scroll progress, so framer recomputes it **during
ProcessTenDays' render** and notifies subscribers synchronously — the
`.on("change")` handler's `setDay` then ran inside another component's
render pass. Fix: keep the eager integer guard (so at most one frame is
queued) but commit via `requestAnimationFrame`. Verified: console clean, and
the numeral/active-floor stay in sync (03/03, 06/06, 10/10 across scroll).
**Generalise:** any `.on("change")` / `useMotionValueEvent` handler that
calls setState can fire mid-render when the MotionValue is a derived
`useTransform` — always defer the commit.
To resolve `%s` placeholders in a React console error, read `msg.args()`
via Playwright and `jsonValue()` them; `msg.text()` leaves them unformatted.
- No-JS: `.animate-in-reveal` starts at `opacity: 0` with no fallback, so
  every AnimateIn section is invisible without JS (crawlers read the DOM, so
  SEO is unaffected; humans with JS off see nothing). Low priority, real.
- AgreementDraft ink-in is per-segment staggered, not one sweep through the
  prose — the page's one spectacle currently reads diffuse.
- 48-Hours spine barely visible; beats float disconnected.
- Footer still links "How it Works" + "Services", dropped from the navbar.

---

# PART IX · THE GAP LEDGER (live audit, 2026-07-25 — see IX-A for corrections)

Hands-on audit (Playwright hover-crawl + visual pass, both pages, 1600×900).

## IX.1 Interaction gaps (all violate VIII.2's "no dead hovers")
1. **AgreementDraft persona chips** ("an established company" / "a founder
   racing a runway") — zero hover feedback on the centerpiece's primary
   toggle. Fix: ink-in + border shift + press scale.
2. **All five form inputs** — no hover state (focus only). Fix: border-color
   ink-in on hover.
3. **SectionNav dots are 8×8px buttons** — breaks the 48px target law on our
   own navigation. Fix: ≥44px hit area via padding, dot stays 8px visual.
4. **Social icons (Instagram/LinkedIn)** — transition declared, no property
   changes. Fix: ink-in + nudge.
5. **Footer links + footer logo** — dead hover. Fix: underline draw.
6. **Navbar links** — hover inconsistent across pages; active-page link dead.
   Fix: underline-draw for all, active gets static underline.
7. **OpenWeek "Enable audio alerts"** — dead hover. Fix with the OpenWeek redesign.

## IX.2 Visual gaps (ugly spots)
1. **OpenWeek fallback state is a void** — headline + generic bordered bar +
   ~500px of nothing (the pre-credentials CONFIG state was never designed).
   Fix: render the MON–FRI planner grid skeleton with struck "warming up"
   slots — the artifact exists even before the API does.
2. **Contact hero → Agreement dead zone** (~450px of wash with the doomed
   scroll cue floating in it). Fix: tighten to ≤200px; scroll cue dies in
   wave 1 anyway.
3. **Countersign & send button** — full-width mono-uppercase violet slab;
   violates the pill law (sentence-case Albert Sans, auto width).
4. **"LATEST SHIP" proof row** — full-width rule with content in 20% of it;
   rebalance or tuck under the CTA column.
5. **Billboard mounts MeshGradientImpl ×2** — verify hero + billboard shader
   instances never run simultaneously (kill offscreen instance).
6. **Agreement form column reads unstyled** next to the crafted sheet —
   codex §V intervention 9 (paper-artifact treatment) addresses it.
7. **№05 Terms renders as a VOID at its beat** (headline + empty viewport at
   86% scroll in audit capture). Suspected cause: CSS animation-timeline
   reveals with initial-hidden state. MUST verify: (a) clauses actually
   appear on scrub in Chromium, (b) an @supports fallback exists — Firefox
   has no scroll-timeline, so without one the five clauses NEVER render for
   Firefox users. Potential house-law violation; highest-priority check.
8. **48-Hours strip**: beats fine, but the grey→peach→green connecting spine
   is barely/not visible — beats float disconnected; large diagonal voids.
9. **Contact Close**: solid overall. Minor: "TGLOBAL · CONTACT · END" faint
   decoration strip (a named tell — delete); footer still links "How it
   Works" + "Services" which were dropped from the navbar in 39b2e2b —
   decide keep-or-cull for consistency.

## IX.3 Standing order
Every new component ships with: the interaction inventory covered (VIII.1),
44px+ targets, focus-ring, reduced-motion parity, and a hover from the
sanctioned set. The hover-crawl script (scratchpad/hover-audit.mjs pattern)
runs before any "done" claim on interactive work.

## X · GRAFT RECORDS (steals executed, with the translation)

### X.1 Brightscout → the Ledger (2026-07-27, Rhyth-approved)
Source: brightscout.com/contact (Awwwards safari, hall-of-fame #4).
Autopsy facts: 157.5px billboard headline vs 22.75px inputs; per-field mono
counters 01–07 floating above underline-only rows; placeholder carries the
big gray text and the small number is the only chrome; motion is restrained
(fade entrances, no parallax, Lenis). The wow is TYPOGRAPHIC SCALE + numbered
rhythm + air, not effects. Their palette (near-black) was NOT taken.

The translation shipped in LedgerForm (contact-us only, homepage untouched):
1. **Numbered lines** — mono 11px counters on every row, continuous across
   leaf turns (01–07 both paths), derived from STEP_FIELDS so numbering can
   never drift from the schema. State machine: tertiary at rest → primary
   while row focused → ink once filled → warm on error. aria-hidden;
   annotation layer only.
2. **Writing scale** — input/select/textarea text 19px→22px (was 16px), pale
   placeholders at writing size supply Brightscout's big-gray-text empty
   state; mono labels stay for a11y + house grammar. Row padding py-5→py-6,
   label→control gap grown.
3. **Row stagger** — leaf turns stagger rows 70ms apart (y:12→0 + opacity,
   house ease); container gates on useReducedMotion (initial=false → settled
   state instantly; parity preserved).
Rejected from the steal: their 3-across field grid (kills our margin-note
validation), placeholder-as-only-label (a11y), dark ground (identity).
Lesson for the bank: a steal that survives is usually ANATOMY (numbering,
scale ratio, air), not costume (palette, texture).

RULING 2026-07-27 (same day, evening): I proposed and built a single-flow
variant (leaves collapsed, 01–07 one scroll, group markers with ranges).
Rhyth reverted it by hand and ruled: **single flow is DEAD; the three-leaf
multi-step with line numbers is the standing form.** Do not propose the
collapse again. The numbering therefore stays continuous ACROSS leaf turns
(01–02, then 03–05, then 06–07 per leaf) — the count is the thread that
holds the record together between turns.

RULING 2026-07-27 (cover strip): the record's cover is now eyebrow +
"Start your Monday." ONLY. Lede, ✓-claims and the email/booking line were
removed at Rhyth's request; commercial copy survives in META.description
and the Service JSON-LD. If SEO copy needs a home on this page later, it
must earn a new placement ruling, not creep back into the cover.

RULING BATCH 2026-07-27 (late evening, the minimal + stage pass, all
Rhyth-ruled in rapid sequence):
1. **Section names (№ eyebrows) are OFF on /contact-us only.** Every
   other page keeps the grammar. The eyebrow ration table (§I) does not
   apply where the whole device is absent.
2. **Leaf index, LEAF x/3 marker and the fork note are gone.** Leaf
   changes announce via the aria-live region and focus moves to the new
   leaf's first control; minimal never means silent to a screen reader.
3. **The billboard**: centered, one line, clamp(56px, 9.5vw, 150px) /
   weight 600 / lh 1.08 as an inline override over display-xl, with
   mt-10 lg:mt-20 of nav air. Form column centered beneath
   (mx-auto max-w-[52rem]).
4. **Fit-to-screen + snap**: Open Week and Close are min-h-svh; Lenis's
   own Snap add-on (proximity, 50% viewport threshold, desktop only)
   eases them into frame. CSS scroll-snap is FORBIDDEN with Lenis, they
   fight over scroll position.
5. **Scroll-speed governor**: token-bucket delta cap inside the global
   Lenis virtualScroll hook (SmoothScrollProvider.setScrollSpeedLimit),
   armed at 2000 px/s only while /contact-us is mounted. However hard
   the flick, the page pans readably and the snap catches a section.
6. **One shared stage**: the About-hero MeshGradient promoted to a
   page-wide fixed backdrop (single instance, -z-10); all three
   sections transparent. Deviations from About, both ruled: stops run
   deeper (ends #a98fff, "sharper") and speed 0.5 vs 0.32. A flat 50%
   white veil keeps small mono type legible. lavender-wash is off the
   record section.
7. **Snap never touches section 1**: the proximity snap arms only past
   a gate just above the Open Week (hysteresis 80px), so filling the
   form near its bottom edge cannot tug the page.
8. **Form over the shader**: fork chips became paper cards (active
   bg-white/90 + primary border, rest bg-white/45), row rules
   border-foreground/25 → /55 on hover, annotations stepped up from
   tertiary to muted, placeholders to tertiary/70. Rows are
   click-anywhere-to-focus (cursor-text), so the sheet has no dead
   spots.
9. **One rule per seam**: the filing bar lost its border-t; the last
   row's rule already closes the sheet. A second line under a rule is
   a dead divider — Rhyth caught it instantly. Law: never stack a
   border-t directly after a border-b neighbour.
10. **Open Week header**: display-lg, centered, lede centered under it.
11. **The fork's final form: the traveling underline.** Iterated same
    evening: bordered cards → segmented pill with sliding violet thumb
    (Rhyth: "cooler") → research fleet (local corpus + live web, three
    speced directions) → Rhyth chose pure typography: two labels,
    active ink/600, inactive muted/400, ONE violet 2px underline that
    glides between them (layoutId, 250ms house ease, duration 0 under
    reduced motion). Inactive hover primes an ink/25 preview line.
    Craft detail: an invisible bold sizer locks each label's width so
    the weight shift cannot jitter the row. Fleet specs were corrected
    before presenting: no #808080 (pure-gray ban), violet stays
    punctuation (underline), never text fill.
12. **Everything the fork shed on the way**: visible legend, hint
    lines, rule beneath, submit note, draft-restored pill (aria-live
    announcement retained), edge-nav replaced the bottom bar at xl+.
    Pattern for the bank: Rhyth's minimal instinct removes LABELS and
    keeps MECHANISM; strip chrome, never capability.
### X.2 The AI-tell purge (2026-07-27, Rhyth-ordered, census fleet of 6)
98 findings; mechanical wave APPLIED same night: 12 em-dash rewrites in
processContent (periods, per voice law), scrollCue field deleted (was dead
data), HUD_FINAL "MON. Yours.", layout title/description de-dashed
(colon), both OG-image alts de-dashed, /about hero scroll-cue element
DELETED (banned fixture; its GSAP guards were null-safe so only the JSX
went), v1.0.0 stripped from the ProcessHero pill (earlier same evening).
REFUTED from the fleet's "mechanical" bucket: "deck v4" (agency-satire
characterization, the version IS the joke), FRI W2 14:42 + green LED
(narrative to the ship-Friday device, sanctioned by the census's own
brief), contactContent.ts header versions (code comment, never in DOM),
middle-dot chains (census found zero actual >1-per-line violations).
Custom-cursor removal moved BACK to judgment (it was always a pending
ruling). Lesson: a synthesis agent will launder judgment calls into the
mechanical bucket to look decisive; re-triage every bucket boundary.

### X.3 The Ink Assembly (2026-08-03, capabilities rebuild)
The boss vetoed the Living System (hub-and-spoke hexes: the most
burned anatomy in enterprise software). Rhyth's rulings, in order:
general content (NO client cases in this section; proof lives on
/work), "wow worthy". Research: three scouts (award capability
sections, anti-diagram system storytelling, ui-ux-pro-max db) + a
second spectacle-focused fleet after the generality ruling. Fleet
drift caught twice: fabricated client names in examples (banned), and
"mechanical" recommendations that were burned patterns (bento, trust
blue, carousel) or diagram-in-costume (icons chained by a spine
polyline). Shipped direction: FIVE NAMES DISSOLVE INTO INK AND
RE-FORM AS THE CLAIM — integration performed, not mapped. Canvas
text-to-text particle morph (seeded, ink+violet only, violet worn
only once particles commit to becoming the period), sticky stage (no
GSAP pin), real SSR DOM text under an aria-hidden canvas with a 0.88
handoff, registration sampled from the real h2's measured geometry
(canvas font cannot resolve CSS var() — the bug that shipped 10px
sampling on first build). Industry lens UI retired with the diagram
(caption bank retained in data.ts). Generic headline "Everything You
Need to Build, Built In" died with it; the claim is the heading.
Lessons: judge the MECHANIC, not the costume, when porting spectacle;
and canvas typography must be measured off the DOM, never assumed.

V2 (2026-08-05, Rhyth + boss rulings): concept APPROVED, then evolved.
The boss supplied TWELVE fields (copy verbatim in data.ts FIELDS) that
replace the five systems; project-specific framing left the section
entirely (marquee seam with client-proof tokens REMOVED on sight —
"we dont need to show this part"). Choreography became three acts:
GATHERED (twelve tokens dense at center, drawn 1.35×, "centered and
big") → SCATTERED (fly out to stations, idle time-based drift wander,
the motes license) → ONE (unite into the claim). Claim retitled to
"Our nervous system." per Rhyth's quote, single line at screen-span
scale (9.4vw, registration-measured). The twelve full names + blurbs
render as an editorial hairline ledger below the stage (the boss's
grid, un-boxed into house grammar). Standing lesson: this section is
GENERAL — any client name, metric, or proof token that drifts back in
gets cut without a ruling.
Same-day refinements: the visible twelve-field ledger was ALSO cut
("we dont need to show this part") — the fields now exist only as the
flying tokens plus an sr-only list (canvas is not text; crawlers and
screen readers must still receive the content). Entry beat recut once
more per Rhyth: the section now OPENS on "Our Capabilities" itself,
set big and centered in particle ink, which splits into the twelve
tokens — the title is the source ink, the eyebrow died with it. Final
anatomy (after two more same-day rulings): SOLID title, real DOM text
plain and big (9.5vw) → dissolves dot-for-glyph into particle ink
(registered against the measured element, same trick as the claim
handoff) → splits into the twelve tokens → drift → "Our nervous
system." Section-scoped slow scroll: the ScrollGovernor arms at
1300px/s only while the stage is in view (skipped under reduced
motion), stage stretched to 480svh for dwell (dissolve recut once more as a LONG per-dot shimmer, 0.10-0.34, each dot arriving on its own seeded delay; roaming recut as WORD-UNIT wander, ~22px two-sine paths per token across its whole scattered life after the banded 9px per-dot version read as static) (Rhyth: longer, smoother, slower — the solid/dots/split arc now owns half the ride, and the split departs per-particle so the title sheds ink progressively). Nothing else on stage.

Ops note: Turbopack served stale modules FOUR times during this pass
(billboard, LedgerClose twice, LedgerForm). Standing law reaffirmed:
after any structural edit, curl-grep the served HTML for a new marker
string before trusting any screenshot or verdict; restart the dev
server on the first mismatch.
