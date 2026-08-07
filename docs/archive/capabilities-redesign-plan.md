# Capabilities Section Redesign — Research-Backed Plan

**Date:** 2026-07-03 · **Scope:** homepage section 6 (`src/components/Capabilities.tsx`)
**Method:** 9-agent research workflow — code-level critique, 4 research lenses (component
libraries, live B2B sites, motion trends, conversion patterns; June–July 2026 sources,
52 dated findings, 44 verified candidates), synthesis into 3 directions, adversarial
verification of every direction (all URLs re-fetched, motion-off stories checked against
this repo's hard rules).

---

## The brutal verdict (verified against the actual code)

The section is the weakest on the homepage, for four reasons:

1. **Copy is commodity catalog language.** "Central nervous system of your business",
   "cornerstone of trust", "high-performance engines" — interchangeable with any
   enterprise vendor. Elsewhere the site says "Demos trump decks" and "Sprints, not
   quarters"; this section reads like a different, weaker website.
2. **A third of the grid says nothing.** The three illustration tiles (tech-logo
   hexagons, our own logo, a glassmorphism cluster) are decoration without narrative —
   one of them is literally just our logo in a feature grid.
3. **The energy dies.** After three genuinely kinetic sections (Problem cascade,
   HowItWorks pin, Services timeline), this section's only motion is a staggered fade-in
   and a 2px hover lift.
4. **Layout and copy tell different stories.** The diagonal bento is a visual exercise;
   nothing about the grid communicates hierarchy or sequence.

**Worth keeping:** the responsive grid engineering (per-row `fr` templates, clamp()
tuning), the inline-SVG illustration architecture, the a11y markup, and the
reduced-motion foundation. This is a re-skin + re-narrate, not a re-architecture.

**Single highest-leverage change:** the copy, not the animation. Proof-first cards
(problem → our approach → named outcome) with asymmetric sizing for hierarchy.
Animating the current generic copy would polish the wrong thing.

---

## ⚠️ Before anything ships: the proof-point problem

The research produced example rewrites ("One customer recovered $4.2M…", "20+ clients…",
"zero audit findings"). **Those numbers are structural placeholders, NOT facts.** Every
metric must be replaced with a real, client-approved number before any of this copy is
used. Gathering those proof points (from case-study data in `src/app/work/data.ts` +
whatever the founders can substantiate) is the critical path — content, not code.

---

## Direction 1 — RECOMMENDED · "Evolution: Asymmetric Bento + Proof Points"
*Effort M (4–5 dev days + copy approval) · Firefox risk: minimal · Verifier: REVISE→fixed*

- Keep the bento skeleton; replace equal 3×3 with **asymmetric sizing** (one 2×2 hero
  card + supporting 1×1s — larger tiles get ~2.6× longer eye fixation per the research).
- Replace the three decorative tiles with **proof-point cards**: client name + real
  metric + link toward /work.
- Rewrite all six cards problem-first (needs boss sign-off + real metrics).
- Motion: GSAP ScrollTrigger **scrub, no pin** (fade + translateY per row). Verifier's
  correction applied: gate ScrollTrigger init with `useMounted()` + reduced-motion check
  per `src/lib/useMounted.ts` house pattern — do NOT rely on framer/Magic-UI
  "built-in" reduced-motion handling (it isn't automatic; see repo memory on SSR
  hydration). Motion-off = static, fully-visible stack, identical layout.
- Components (all URLs verified live): Magic UI **Bento Grid**
  (magicui.design/docs/components/bento-grid), Magic UI **Number Ticker** (verify its
  reduced-motion behavior ourselves before trusting it — repo already has its own
  NumberTicker primitive which may be the better choice), optional **Border Beam**
  (SVG+gradient, no blur — Firefox-safe).
- Why recommended: highest proof-density for lowest risk; keeps what works; every
  Firefox landmine avoided (JS-driven motion, no blurs, no scroll-timeline).

## Direction 2 — "Ambitious: Alternating Editorial Narrative"
*Effort M (4–6 days + visual assets) · Firefox risk: minimal · Verifier: REVISE*

- Replace the grid with three full-width alternating pairs (problem/outcome text ↔
  product visual), editorial magazine rhythm, `whileInView` reveals.
- Verifier correction: the claimed "built-in prefers-reduced-motion support" in
  framer-motion is **not** automatic — must use the house `useMounted` gate pattern.
- Real cost: needs a designed/captured product visual per pair (screenshot or loop) —
  that asset work is the hidden critical path. Adds ~180vh of scroll.
- Choose if: boss wants the section to feel like a story, and we have real product
  surfaces we're allowed to show.

## Direction 3 — Wildcard: "Case-Study Proof Carousel"
*Effort L (4–6 dev days + 2–4 WEEKS content/legal) · Firefox risk: low-med · Verifier: REVISE*

- Horizontal Embla carousel of 6–8 Challenge→Solution→Impact cards, big brand-purple
  metric numerals, auto-advance 5.5s.
- Verifier corrections: auto-advance must be gated in JS via `useMounted` +
  reduced-motion (a CSS media query cannot control Embla), and the effort estimate was
  sandbagged — client approvals for named metrics realistically take weeks.
- Choose if: we're ready to run a real client-approval process. Boldest, most
  differentiated, slowest to ship.

---

## Copy rewrite framework (needs boss approval — content only, no code)

Per card: **(1)** lead with the customer's pain as a question or blunt statement,
**(2)** our POV in one sentence ("We build X to Y, not [vendor default]"),
**(3)** one real proof point. Voice: match "Demos trump decks" — direct, second-person,
zero jargon. Example shape (metrics are placeholders):
> **"Billing systems leak revenue — ours don't."** Custom engines for SaaS, usage-based,
> and hybrid models. [REAL CLIENT] recovered [REAL METRIC].

## Suggested sequence

1. Boss picks a direction (recommend #1) and blesses the copy framework.
2. Founders supply real proof points (or we mine `work/data.ts` for approved ones).
3. Build behind the existing dynamic-import boundary; verify with
   `npm run sweep -- /` (motion ON/OFF matrix) + real-Firefox pass before ship.
