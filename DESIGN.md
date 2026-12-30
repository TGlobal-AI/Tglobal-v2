<!-- TGlobal Design Constitution v2 · rebuilt 2026-07-24 after v1 was rejected as too shallow.
     Sources: verbatim repo extraction (fonts/globals.css/primitives/process components, file:line cited),
     motion-craft research (GSAP/NNg/CSS-Tricks, numbers not vibes), autopsy of 9 recent Awwwards SOTD
     winners (Outfit, Wolverine, Jasmine Gunarto, Cyd Stumpel, Sidewave, Obys et al).
     Prototype mockups are NOT a source of truth; this file is. -->

# TGLOBAL DESIGN CONSTITUTION v2

**Identity in one line:** a modern engineering ledger, printed on warm paper in
lavender light — ink headlines, mono annotations, serif-italic accents — where
**time is the material**: pages are engagements you live through by scrolling,
and every promise lands as a stamped clause.

**The metaphor everything traces to:** *the two-week sprint made physical.*
Days are scroll distance. Documents are objects that change hands. Commitments
are seals. The contact page is the first artifact of the engagement.

**The three materials.** Every surface on the site is built from exactly three
materials, and knowing which one you're holding decides every styling question:

1. **Paper** — the grounds: white `#ffffff`, warm linen `#fbf8f1`, cream
   `#fdfaf2`. Paper carries texture (grain, dot-grid) and hairline rules.
2. **Ink** — what's printed: `#03020b` display type, `#595959` body, mono
   annotations, 1px rules, line-drawn illustrations. Ink is never grey-blue.
3. **Light** — the lavender: shader washes, gradient fields, the violet
   accent. Light is atmosphere and punctuation, never structure.

If an element can't say which material it is, it doesn't ship.

---

# PART I · COLOR

## 1.1 The lavender law (supreme)

At page level TGlobal reads **LAVENDER, never blue**. The color impression is
carried by light washes and tints — `#f8f3ff · #efe6ff · #e7dffd · #d5c8ff ·
#c5baff` — on warm paper. Deep violet `#4b28ff` is **punctuation**: one accent
word, one primary CTA per beat, seals, active states. Never large type blocks,
never a ground, never paired into a dark gradient. Award-audit support: every
2026 SOTD autopsied ran a 2-color base with **accent-on-threshold** (accent
appears only at interactive/semantic moments) — that discipline is what reads
as expensive. If a screen reads "blue site", it is off-constitution regardless
of hexes used.

Scope note (amended after critique round 1): the warm-vs-cool ban governs
**surfaces, grounds, and tints**. The text-ink greys (`#595959`, `#6e6e6e`,
`#404040`) are deliberately neutral — they are pre-cleared AAA tokens and read
as ink, not as blue; do not "warm" them (visual-fidelity law) and do not cite
them as a warm-grey violation.

**Semantic color laws (ruled 2026-07-24, from the experiments critique):**
- **Peach = time passing.** `#f5ddd4` carries the dawn connotation site-wide:
  the shader's dawn stop, the Open Week's TODAY column whisper-wash, the
  48-Hours strip's progress gradient (grey → peach → green across H+0→H+48).
  Peach never marks state or action — only the passage of time.
- **Green = it became yours.** `#007a3f` appears exclusively at ownership/
  arrival moments: LIVE, YOURS chips, BOOKED, PLAN DELIVERED, arc endpoints.
  Never decorative, never navigational — scarcity is the meaning.
- **Violet reads violet only on warm ground.** At display sizes `#4b28ff`
  drifts blue on cool/white fields; the fix is always environmental (warmer
  surrounding wash — more `#efe6ff`/peach), never a hex change.

## 1.2 Token table (verbatim from `globals.css:6-62` — never invent adjacent values)

| Token | Hex | Material | Law |
|---|---|---|---|
| `--color-background` | `#ffffff` | Paper | Default ground. Pages open AND close light (bookend rule). |
| `--color-surface` | `#f6f6f6` | Paper | Card fill (`.card-base`). |
| `--color-surface-alt` / `-mid` | `#fdfdfd` / `#e9e9e9` | Paper | Subtle plate / pressed states. |
| `--color-foreground` | `#03020b` | Ink | Display + primary text. |
| `--color-foreground-mid` | `#404040` | Ink | `.eyebrow` color. |
| `--color-muted` | `#595959` | Ink | Body ladder. AAA: 7.00:1 on white, 6.76:1 on `#E9EFFF`. Never lighten. |
| `--color-tertiary` | `#6e6e6e` | Ink | Captions/annotations only, never body. |
| `--color-border` / `-mid` | `#e1e2e6` / `#d0d5dd` | Ink | Hairlines. 1px. Rules, not boxes. |
| `--color-primary` | `#4b28ff` | Light | THE accent. Punctuation only (§1.1). |
| `--color-primary-dark` | `#3d31cb` | Light | Hover/pressed of primary, nothing else. |
| `--color-primary-soft` / `-tint` | `#f4e1fc` / `#c5baff` | Light | Tints for washes/dot-grid. |
| `--color-accent-violet` | `#bd70f6` | Light | Wash ingredient + pulse rings (`process-anatomy-pulse`). Not text. |
| `--color-accent-warm` | `#fc5038` | Light | Seals + one alarm note. **Max one family appearance per beat.** |
| `--color-accent-green` | `#00a656` | Light | Decorative green (dots). Fails AA as text. |
| `--color-accent-green-deep` | `#007a3f` | Light | LIVE/success where text meets green. AA-safe. |
| `--color-paper` | `#fbf8f1` | Paper | Warm linen editorial ground. |
| `--color-paper-alt` | `#f4eef9` | Paper | Lavender-washed section ground. |
| `--color-paper-cream` | `#fdfaf2` | Paper | Document objects: SOW, artifacts, intake sheet. |
| `--color-soft-lavender` | `#e7dffd` | Light | Accent wash. |
| `--color-soft-warm` | `#f5d4cb` | Light | Peach — dawn/time-of-day connotation. |
| `--color-soft-mint` / `--color-soft-sky` | `#c8e6d8` / `#d8e4f3` | Light | Reserved (/about family). Not on /process or /contact-us. |
| `--color-ink` / `--color-ink-soft` | `#0e0a1e` / `#1a1233` | Ink | The one dark beat per page, INSIDE surfaces (terminal garnish, artifact objects). Never a full-bleed bookend. |

## 1.3 Wash recipes (verbatim — reuse, never approximate)

- **`.lavender-wash`** (`globals.css:250`): `radial-gradient(ellipse 70% 50%
  at 50% 40%, rgba(189,112,246,.18) 0%, transparent 60%)` +
  `radial-gradient(ellipse 60% 40% at 20% 80%, rgba(75,40,255,.10) 0%,
  transparent 60%)` over `linear-gradient(180deg, #ffffff 0%, #faf7ff 100%)`.
  The standard section wash. The ellipse dimensions and `transparent 60%`
  stops are load-bearing — copy the class, never approximate it.
- **`.hero-stripes`** (`globals.css:258`): the violet radials plus a 96px/176px
  `repeating-linear-gradient` of `rgba(197,186,254,.22)` vertical bands over
  `linear-gradient(180deg, #ffffff 0%, #f5effd 58%, #e9ddff 100%)` (the 58%
  mid-stop shapes the fade). Home hero only.
- **`.dot-grid-bg`** (`globals.css:245`): `radial-gradient(rgba(193,184,254,.55)
  1px, transparent 1px)` at `28px × 28px`. Paper annotation texture.
- **`.purple-card`** (`globals.css:278`): `135deg, #4b28ff → #7358fd → #a48dff`.
  The ONLY sanctioned violet surface; use where already deployed, don't spread.

## 1.4 Shader palettes (Light, live)

`MeshGradient` from `@paper-design/shaders-react`. Per-page single-source
palettes; hero and closing billboard share ONE palette (bookend-instrument
rule). `/process` = `PROCESS_COLORS` (`processPalette.ts`): `#ffffff · #f8f3ff
· #efe6ff · #f5ddd4 · #d5c8ff` — the peach stop makes the dawn→noon sweep read
as daylight. House props (from `ProcessBillboard.tsx:44-53`): `distortion
0.55 · swirl 0.4 · grainMixer 0.32 · grainOverlay 0.16 · speed 0.28 gated to
0 when offscreen · maxPixelCount 1_440_000`. New shader deployments copy these
numbers, then argue for deviations here first.

**/contact-us palette (ruled after critique round 1):** the contact page runs
**NO WebGL shader**. Its bookends (C-1, C-5) use the `.lavender-wash` CSS
recipe verbatim — same lavender family as `PROCESS_COLORS`, zero shader cost,
and the calm register §7.2 demands. This supersedes any earlier "reuse
PROCESS_COLORS shader" phrasing; `docs/CONTACT-COPY.md` is aligned.

---

# PART II · TYPOGRAPHY

## 2.1 The three voices (from `layout.tsx:17-47`)

| Font | Loaded as | Role |
|---|---|---|
| **Albert Sans** | 400/500/600/700, `--font-albert-sans`, swap | The voice. All display + body. Display weight ≤ 500. |
| **Instrument Serif** | *italic 400 only* (deliberate — no roman loaded) | The accent voice: ONE italic word/phrase per headline ("two weeks.", "Friday.", "ships.", "Monday"). Never body, never labels, never more than one run per headline. |
| **JetBrains Mono** | 400/500, `--font-jetbrains-mono` | The annotation layer: `№` indices, eyebrow-labels, day codes, seals, ledger rows, form field numbering. 500 = labels, 400 = captions. |

This three-voice hierarchy (sans display / serif accent / mono metadata) is
also the current award-tier editorial pattern (Obys, Jasmine Gunarto) — it
signals curated information architecture. **No fourth voice, ever.**

## 2.2 Scale (verbatim classes — do not invent sizes)

| Class | Spec (from `globals.css`) | Role |
|---|---|---|
| `.display-xl` | `clamp(48px, 8.4vw, 120px) / 1.2 / -0.06em / 500` | Page H1 only. |
| `.display-lg` | `clamp(38px, 5.6vw, 80px) / 1.1 / -0.05em / 500` | Section headlines. |
| `.display-md` | `clamp(28px, 3.2vw, 44px) / 1.15 / -0.04em / 500` | Sub-beats. |
| `.eyebrow` | `clamp(20px, 2.22vw, 32px) / 1 / -0.06em / 400`, `#404040` | Plain pre-title. No pill, no border, no uppercase. |
| `.editorial-label` | mono `clamp(11px, 0.78vw, 13px) / +0.16em / uppercase / tnum ss01`, 1rem gap | The `№ 04 — WHAT YOU'LL OWN` spec row. |
| `.body-lg` | `clamp(16px, 1.4vw, 20px) / 1.55`, muted | Ledes. |
| `.body-md` / `.body-sm` | `16px` / `14px`, `1.55`, muted | Body / captions. |

## 2.3 Composition laws

1. **Accent grammar:** ink headline + exactly one Instrument-Serif-italic run,
   colored `text-primary` OR left ink — never two accent runs, never bold+color
   together. ("We crush it to *two weeks.*")
2. **Negative tracking is load-bearing:** the scale's `-0.04 → -0.06em` is the
   optical correction that makes large type intentional (award-audit: universal
   at 4rem+). Never zero it out; never apply it below `display-md` sizes.
3. **Tight display, loose body:** display 1.1–1.2 line-height against body
   1.55 is the hierarchy engine — don't compress body to fit layouts.
4. **Mono density rule:** density comes from the annotation layer (labels, day
   codes, folios), never from cramming body copy. When a layout feels empty,
   add an annotation, not a paragraph.
5. **`tnum` everywhere numbers align** (day tickers, ledgers, HUD) — already in
   `.editorial-label`; extend via `fontVariantNumeric: "tabular-nums"` as
   NumberTicker does (`NumberTicker.tsx`).

---

# PART III · SPACE, GRID & CHROME

## 3.1 Shell geometry

- `.site-shell` = `min(1440px, 100% − 48px)`, centered — every section.
- `.section-pad` = `clamp(4rem, 9vw, 9rem)` block padding.
- Section anatomy (top to bottom): `editorial-label` row (№ + rule + title) →
  headline (`display-lg`, accent run) → optional `body-lg` lede (≤ 2 lines) →
  the beat's stage. One idea per viewport-height beat.
- **Rules are furniture:** 1px `--color-border` hairlines partition content
  (ledger rows, terms clauses, chapter rails). Boxes are reserved for objects
  (cards, documents, seals). If it isn't an object, it doesn't get a border box.

## 3.2 Fixed furniture (geometry from repo)

| Piece | Spec | Source |
|---|---|---|
| ScrollProgress | 3px bar, `fixed top-0 z-[60]`, spring `stiffness 200 / damping 30`, origin-left, `bg-primary` | `ScrollProgress.tsx:50-80` |
| Dot rail | `fixed right clamp(12px,1.5vw,24px)`, 8px dots, 12px gap, active = primary + `0 0 0 2px rgba(75,40,255,.35)`, hover scale 1.3 | `globals.css:1097-1193` |
| Sprint HUD (/process) | fixed bottom-left, desktop ≥1024px only; maps page progress → `MON W1 · 09:00 … FRI W2 · 17:30` (working day 09:00–17:30, 510 min); final state at progress 0.96 → "MON — yours"; green dot = live (`--color-accent-green`), violet = recording | `ProcessHUD.tsx:10-126` |
| FilmGrain | fixed inset-0, `z-9999`, opacity **0.035**, `mix-blend-mode: overlay`, 256px SVG turbulence tile | `globals.css:1083-1092` |
| Navbar | absolute (scrolls away, hero-scoped), theme via CSS vars (light: ink fg, primary hover; dark: white fg stays white), links Problem · Capabilities · Work · Process · About Us + pill CTA | `Navbar.tsx:117-165` |
| PageTransition | **opacity-only**, 0.24s, house ease, `mode="wait"`, `initial={false}` — any transform on the route wrapper breaks every ScrollTrigger pin | `PageTransition.tsx:51-87` |

## 3.3 Texture doctrine

Depth comes from **layered paper** — grain (0.035), dot-grid, washes, 1px
rules — never drop-shadow stacks, never glass. The two sanctioned shadows:
`.card-base` hover (`0 24px 60px -28px rgba(75,40,255,.18)`) and
`.pill-primary` (`0 10px 30px -12px rgba(75,40,255,.55)`). Hairline
refinement (award-audit): 0.5px rules with 1px fallback on high-DPI is
approved where rules sit dense (ledgers).

---

# PART IV · MOTION CONSTITUTION

## 4.1 Doctrine

Scroll-scrubbed, deterministic, editorial. **Motion is information — progress
through time — never decoration.** Every animated element must answer "what
does this tell the reader?" Scroll = time is the site's one governing
invention; time-based motion is allowed only for micro-interactions ≤ 500ms
and ambient breathing (marquee, motes, wordmark).

## 4.2 Easing table (complete — no other curves)

| Curve | Value | Use |
|---|---|---|
| **House ease** | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything: reveals, pills, nav underline, page fade. |
| Soft-long | `cubic-bezier(0.16, 1, 0.3, 1)` | ≥800ms cinematic sequences + RotatingWord enter. (Also the measured award-production standard.) |
| Exit peel | `cubic-bezier(0.55, 0, 0.65, 0.2)` | RotatingWord letter exit only. |
| Card hover | `cubic-bezier(0.22, 0.61, 0.36, 1)` | `.card-base` transform only. |
| Scroll-cue | `cubic-bezier(0.4, 0, 0.2, 1)` | `.scroll-cue-trail` only. |
| backOut (JS) | `1 + 1.70158((t−1)³ + (t−1)²)` | TenDays layer rise only. |

A sixth curve is a constitutional amendment, not a style choice.

## 4.3 Duration & stagger tokens (measured house values)

| Token | Value | Evidence |
|---|---|---|
| Micro | 150–200ms | pill color 0.2s, lab-tooltip 180ms, pill transform 0.18s |
| Standard reveal | **0.7s / 28px rise** | AnimateIn defaults (`AnimateIn.tsx`) — and the award-measured 20px-class reveal distance |
| Mask reveal | 0.85s, y from 110% | MaskReveal |
| Word reveal | 0.55s / 12px / stagger 0.03s | WordReveal |
| Char split | 0.7s / stagger 0.025s / blur 4px / y −22% / scale .96 | CharSplit — **once per page** |
| Number count | 1.6s | NumberTicker |
| Nav underline | 0.35s scaleX, origin right→left on hover | `globals.css:923-966` |
| Stagger ladder | char 0.025–0.05s · word 0.03s · field 0.045s · card/list 0.06s (MaskReveal) · 80–120ms for object choreography | repo + research consensus |
| Hero contract | **first-fold reveal completes ≤ ~800ms** after paint; nothing above the fold waits for scroll | award autopsy (520–800ms window) |
| Ambient | marquee 22/36/50s · breathe 2.2–2.6s · wordmark 14s · motes 7s | globals verbatim |

## 4.4 Scroll grammar (Lenis + GSAP, exact config)

- Lenis: `lerp 0.08`, `wheelMultiplier 1.2`, `autoRaf false` — driven by GSAP
  ticker; `lagSmoothing(0)`; ScrollTrigger refresh → `lenis.resize()`; smooth
  wheel desktop only (`SmoothScrollProvider.tsx:228-355`). Do not fork these.
- Scrub feel: `scrub: true` for text/opacity beats; `scrub: 0.5–1` where mass
  should lag (grid detonation, lanes). Never `scrub: 2+` (reads as broken).
- Pins: **one major pin per page** (the centerpiece). `anticipatePin: 1`,
  `invalidateOnRefresh: true`, sticky-stage pattern, `svh` units never `vh`.
  Pins are gated off below 1024px — mobile gets the flow variant, always.
- Anchors near pins use the pin-aware handler (lands at `trigger.end + 1`).
- Snap (if used on day beats): `snap` increments at beat fractions with
  velocity-scaled duration `{min: 0.2, max: 0.6}` and `delay ≤` scrub lag, so
  snap never fights Lenis. Test on-device; drop snap before shipping jank.

## 4.5 Choreography patterns (the house moves, with numbers)

1. **Stamp/seal landing** — the site's signature punctuation. Scroll-driven:
   `opacity 0, rotate(-2.5deg) scale(1.6)` → `scale(1)` over
   `animation-timeline: view()` range `entry 10% → entry 60%`
   (`globals.css:1458-1467` — Chromium/Safari only; Firefox + reduced-motion
   get the final state, which is the law's template for progressive motion).
   Interactive stamps (form submit): 1.0→1.15→1.0 scale, ±2° rotation, 60–80ms
   total, house ease, optional 40%-opacity flash starting ~20ms in. Multiple
   seals stagger 120ms.
2. **Layer rise (construction)** — TenDays: each layer rises with backOut,
   window `[a, a+0.6·span]`, y from −42px, alternating ±2.5° settle. Line-draw
   enrichment (elevation, §VI): DrawSVG strokes ~1s per stroke, 0.1s stagger,
   back-to-front (grid → structure → labels), leader-lines draw before their
   annotation fades in.
3. **Dual-rate lanes** — Fork: right lane resolves in windows
   `[0.16+0.1i, 0.26+0.1i]`, left trails at `[0.3+0.115i, 0.44+0.115i]` and
   never finishes; agency rows dim to 60% as their strike draws; LIVE window
   `[0.84, 0.93]`.
4. **Cross-fade day panes** — 12% windows in/out (legible ~¾ of each beat),
   24px settle on arrival, final pane holds. (`ProcessTenDays.tsx`)
5. **Object dealing** — Ownership: cards travel 800–1200ms arcs (scrubbed
   equivalent), rotation spread ±15–25°, stagger 80–120ms, z-index steps of
   10, fan offsets −20 to −40px horizontal / ±10px vertical.
6. **Form step transition** — exit 200ms opacity-out, enter 300ms opacity-in
   starting 150ms after exit begins (~50ms overlap); house ease; no stagger,
   no transform, and **identical choreography forward and backward** — the
   step chips (`aria-current="step"`) are the only directional cue. **Focus
   is set on the incoming step's first field before its fade starts.**
7. **Ink-in (document composing)** — committed field values appear on the
   intake sheet as a 150–250ms per-line mask reveal (the `mask-line-reveal`
   clip-path keyframe), NOT typewriter/scramble — scramble is reserved
   exclusively for the terminal-garnish register.
8. **Magnetic CTA** — strength 0.18, clamp ±8px, return 0.55s house ease,
   rAF + direct transform (`MagneticPill.tsx`). One magnetic element per beat.
9. **Reveal defaults** — AnimateIn 0.7s/28px with IO rootMargin 80px (fires
   early so it's mostly played on arrival). Lists stagger 0.06s.
10. **Ambient life in pins** — a pinned stage must keep one ≤ 2.6s breathing
    element (pulse ring, mote, HUD tick) so scrub pauses never look frozen.

## 4.6 Reduced-motion doctrine (the real one)

The site's policy is **deliberate parity, not blanket kill**: the global
`revert-layer` block (`globals.css:1024-1036`) undoes Tailwind's preflight
nuking so each primitive decides. The law per class of motion:

- **Structural/scroll choreography** (pins, lanes, dealing, detonation):
  skipped entirely — HorizontalPin/TenDays render the flow variant; the
  finished state IS the default state.
- **Opacity-only entrance reveals ≤ ~0.85s** (AnimateIn, WordReveal): run —
  research threshold: small-area opacity micro-motion survives
  reduced-motion; they never move content position meaningfully.
- **Pointer decorations** (Spotlight): disabled entirely.
- **Text theatrics** (MaskReveal): static path via `useReducedMotion()`.
- **Seals**: final state (already the `@supports`/media-query fallback).
- Any `useReducedMotion()` branch MUST sit behind the `useMounted()` gate
  (SSR hydration parity — house bug class).
- **The gate:** `npm run sweep -- <route>` must show identical rendering
  motion-on vs motion-off at 9 viewports before any beat is "done".

## 4.7 Performance & cross-browser floor

- LCP < 2.5s (target 1.8s) · INP < 200ms · CLS < 0.1 · 60fps on Galaxy
  A17-tier Android. ≤ ~20 active ScrollTriggers per page.
- Transform + opacity only; per-frame work on refs/MotionValues, never React
  state; never swap a style between number and MotionValue (framer freeze).
- **Firefox-identical**: no large `filter: blur()` glows (bake to WebP), no
  SVG luminance-mask fades, no reliance on `animation-timeline` (flagged in
  stable FF — always ship the final-state fallback, as `.process-seal` does).
  Verify in real Firefox; headless does not reproduce the blur divergence.
- GSAP premium plugins (SplitText, DrawSVG, MorphSVG, ScrollSmoother) are
  free post-Webflow — prefer them over hand-rolled equivalents; Lenis remains
  the scroll orchestrator (never ScrollSmoother).

## 4.8 Invention registry (one signature mechanic per page — never repeat)

**Taken:** pixelate-morph, particle words, scramble, flight corridor,
light-flood, gallery-of-voices (home + /about + /work) · quarter-collapse
detonation, light-as-time, dual-speed lanes, construction/assembly,
object-dealing, live stamping (/process) · live document composition,
calendar-promise (/contact-us) · read-to-fill figures (/blog).

*Amendment 2026-12-30 (/blog):* **read-to-fill figures.** In-post diagrams
(timeline / steps / stats, authored as ```` ```viz ```` blocks, built in
`src/components/blog/figures/`) fill as the reader scrolls through them:
cells and steps rise from 34% to full ink and a rail draws in reading
order. Scroll-scrubbed and deterministic (§4.1); all text is SSR DOM
(§VIII.2); SSR, first paint and `prefers-reduced-motion` render the
finished figure (§4.6). Reserved for /blog posts; no other page uses it.

**Registered-pending candidates** — steal/twist provenance and full build
specs in `docs/narrative-mechanics-lab.md`; each requires a page-naming
amendment here before build: LAB-01 Deadline Pull (accelerating
zoom-through chapters) · LAB-02 Weight of a Week (variable-font day-weight)
· LAB-03 Countersign (signature-stroke reveal) · LAB-04 Ten Viewports of
Monday (day-slaved scrubbed light film — pairs with
`docs/AI-MEDIA-SCRIPTS.md` B-1) · LAB-05 Margin Narrator (annotation rail).
Codified rejections live in LAB-06 — do not re-litigate them.

---

# PART V · COMPONENT LAW

## 5.1 Primitive inventory (defaults are law; new primitives need an amendment)

**Furniture:** PageTransition (0.24s, opacity-only) · SmoothScrollProvider ·
ScrollProgress · dot-rail/ProcessSectionNav · FilmGrain · MotionProvider ·
IdlePrefetch.

**Reveal grammar:** AnimateIn (0.7s/28px/IO-80px) · MaskReveal
(0.85s/110%/stagger 0.06) · WordReveal (0.55s/12px/0.03) · CharSplit
(0.7s/blur-drop — ONCE per page) · BlurUnblur · ColorSweep.

**Objects & chrome:** MagicCard (glow `rgba(75,40,255,.22)`, radius 320px,
300ms fade) · MagneticPill (§4.5.8) · NumberTicker (1.6s, tabular, sr-only
final value) · RotatingWord (interval 2200ms, letter stagger 0.05s, blur 10px,
`::before` width-spacer so crawlers/SRs never see duplicate text) · Spotlight
(radius 540px, off under RM) · BorderBeam · LogoMark/LogoLoader ·
CountryPicker.

**Scroll machinery:** HorizontalPin (scrub 1, RM-skip) · ScrubScale (to 0.94 /
opacity hold to 60% then 0.5) · SectionShell.

Voice-boundary note: mono **field numbering** (`01 ·` prefixes, ≤13px,
uppercase tracking) is an annotation-layer usage of the mono voice, reserved
for the /contact-us intake and document objects. It is not a licence to
number arbitrary UI elsewhere.

## 5.2 Pills (verbatim `globals.css:771-892`)

`.pill`: 44px height (= a11y floor), 20px inline padding, radius 32, 20px/400/
−0.06em. Variants: `.pill-primary` (violet, white shine sweep ::before
−120%→120% over 0.7s on hover, hover = `primary-dark` + deeper shadow, active
scale 0.985) · `.pill-soft` (10% violet tint) · `.pill-ghost` (dark-surface
only). `.pill-magnetic` adds the 0.55s transform return. **One primary pill
per beat**; secondary actions are text links with arrow, never a second pill.

## 5.3 Cards & documents

`.card-base`: `--color-surface`, 1px border, radius 24, hover −4px translate +
violet-tinged shadow, 0.36s. **Document objects** (SOW, artifacts, intake
sheet) are NOT cards: paper-cream ground, mono header row, ruled lines,
optional seal — they read as printed matter, radius ≤ 8px, no hover lift
(documents don't levitate; they're dealt or they sit).

## 5.4 Seal anatomy (single source: ProcessTerms)

One anatomy: `rounded-[4px] · border-[1.5px] · px-3 py-1.5 · text-[11px]
font-semibold uppercase tracking-[0.14em] · JetBrains Mono · rotate(-2.5deg)`.
Scroll-stamp per §4.5.1. **Two sanctioned inks, same anatomy** (this is one
badge style in two semantic states, not two styles):
- **Warm** (`--color-accent-warm` border + text) — commitments and alarms.
  Max one visible per viewport.
- **Green-deep** (`--color-accent-green-deep`) — received/success/LIVE states
  only (the C-2 submit stamp, YOURS chips family).
A third ink or any anatomy change is an amendment.

## 5.5 Focus & interaction floor

`.focus-ring`: 2px primary outline, 3px offset — on EVERYTHING interactive,
never removed. Nav links: 44px min-height, underline draw 0.35s
right-origin→left-origin (direction flip is the craft detail). Touch targets
48×48px (WCAG floor is 24; tap-error rates run ~3× higher at 24 than 44 — we
build to 48). Forms per §7.3.

---

# PART VI · /PROCESS PAGE SPEC ("Time Made Physical")

Route: `src/app/process/page.tsx`. Copy bank: `processContent.ts` (voice-tested
verbatim — wording changes happen there, never in components). Schema: WebPage
+ BreadcrumbList + Service (HowTo deleted — dead since 2023). Furniture: all of
§3.2 + sprint HUD.

**Pacing law (amendment 2026-07-24):** the Ten-Days pin currently owns ~55% of
total scroll (620svh of a ~16,700px page). Target: **the pin ≤ 40% of the
page's scroll**, achieved by trimming per-day span, not by cutting days. Beats
№04–06 must each get ≥ 60vh of breathing room.

**THE SEAMS (juror-critique amendment 2026-07-24 — beats must hand off, not
abut):** award pages read as one continuous object; six strong-but-separate
scenes is a gap. Three seams are law:
1. **№01→№02:** as №02 enters, ONE project-brief line ("One brief. Two
   futures.") appears center-stage and visibly SPLITS into the two lanes —
   a single element forking via clip/transform. The split moment IS the wow
   instant; two pre-split columns is a defect.
2. **№03→№04:** on day 10 ("doors open"), the structure's door element
   swings and the FIRST artifact (SOW) slides out of the doorway onto №04's
   desk — the building hands over its first document.
3. **№05→№06:** the fifth seal's stamp impact triggers the billboard's
   noon-bloom to begin rising behind it — light answers the commitment.

**HUD events:** the HUD is a clock, not a label — each Friday crossing fires
a ≤500ms micro-event (DEMO chip blinks in, settles); at 0.96 the
"MON — yours" swap uses the stamp choreography (§4.5.1 interactive numbers),
never a plain text swap.

**№03 mobile flow-mode upgrade:** mobile keeps the metaphor — each day row in
the vertical rail carries a compact static 2D elevation glyph (the structure
at that day's state, ~64px, ink strokes, no animation). The isometric stage
carries a full text alternative (`aria-describedby` narrating layer states —
the DAYS `layer` strings are the source).

**№04 closure:** the dealing ends with a mono tally inking in under the desk
rule: "6 / 6 ASSETS — YOURS" (green-deep) — accumulation made explicit.

**№04 RULING (2026-07-24): THE TRAJECTORIES composition.** Overhead desk
view; each dealt document leaves a 1px dotted arc trail in
`--color-border-mid` grey (NEVER violet — six violet arcs would break the
punctuation law); only the document currently in flight carries a violet
leading dot on its arc; landed documents terminate their grey arcs with the
green YOURS chip — the composition's color narrative is grey journey →
green arrival.

- **№ 01 · THE QUARTER COLLAPSE (hero).** The one spectacle. 13×7 = 91 ghost
  day-cells (dead-note labels: meeting, deck v4, sync, review, waiting,
  alignment, steering), epicenter (0.5, 0.47). Acts: focus-pull landing
  (blur 8→0, opacity .35→1, T<0.115) → shockwave (pre-wind ≤0.2s delay per
  cell, −14px anticipation pull, easeIn blast over 0.3, sine jitter tremble) →
  the sentence ships through SPEC(0.5) → BUILD(0.62) → SHIP(0.88) pipeline,
  wireframe-annotated headline ("We crush it to *two weeks.*" — spec tags: h1,
  fixed cost, deadline), landing pill "LIVE IN PRODUCTION · v1.0.0 · FRI W2
  14:42", strikethrough "90 DAYS → 14". 18 motes (2.5–5px, opacity .05–.11)
  keep the stage breathing. **Elevation directive:** profile the 91-cell blast
  on mid-Android; if it can't hold 60fps, composite cells onto ≤ 3 layers or
  canvas — spectacle never buys jank.
- **№ 02 · THE FORK.** 240svh. Dual-rate lanes per §4.5.3; agency rows
  strike-through and fog (opacity → 0.6), TGlobal rows ink-in with underline
  draws; exit states "Week 6: discovery deck approved." vs LIVE pill
  (`accent-green-deep`). Six rows escalate: speed → cadence → artifact →
  economics → independence → aftercare.
- **№ 03 · TEN DAYS, ONE SCROLL (the pin).** Sticky stage; day panes
  cross-fade per §4.5.4; HUD and giant numeral must never disagree (shared
  `DAY_BAND`). Chapter chips (Scope it · Wire it up · Ship in cycles · Go
  live · Own it) ride day indices 0/1–2/3–6/7–8/9. Friday beats get the
  DEMO · RECORDED seal.
  **Elevation directive (the centerpiece fix), full spec:** the right-stage
  layer stack currently renders as staggered lozenge rows — a list, not a
  build. Replace with a **line-drawn isometric structure** on the ruled stage.
  - *Projection:* true isometric (30° axes, equal foreshortening). One
    exploded vertical stack: ten layers, consistent inter-layer gap ≈ 0.6× a
    layer's height, slab proportions ~2:1.4 plan ratio.
  - *Strokes:* built layers = solid ink (`--color-foreground`) 1.5px;
    ghost (future) layers = same paths dashed `4 4` at 1px, 35% opacity;
    the ACTIVE layer's key element strokes `#4b28ff` with a soft `#c5baff`
    outer glow (SVG feDropShadow, small radius — not CSS blur).
  - *State trigger:* day-completeness is driven by the SAME scroll day index
    the panes and HUD read (`DAY_BAND` mapping) — layer i is solid when
    i < activeDay, active-glowing when i === activeDay, ghost when i >
    activeDay. No second source of truth.
  - *Choreography:* this REPLACES the lozenge backOut rise. Per day beat:
    the new layer's strokes draw (DrawSVG) across the first 60% of the day's
    window, back-to-front; its leader line draws in the next 15%; its label
    fades in over the final 25%. The day-numeral keeps its existing settle.
    Friday beats additionally fire the DEMO · RECORDED seal per §4.5.1.
  - *Leader lines:* 1px ink, from the layer's right-edge midpoint, 45° elbow
    then horizontal to a right-aligned mono label (`01 · FOUNDATION POURED`);
    dashed when their layer is ghost. Labels use `.editorial-label` sizing.
  - *Annotation garnish:* one scale ruler bottom (mono ticks), dimension
    marks on the active layer only, breathing plot-dot on the active leader
    line (≤2.6s cycle — the §4.5.10 ambient-life requirement).
  - *Responsive:* the isometric drawing is desktop-kinetic-mode only
    (≥1024px, motion on). The existing Flow mode (vertical rail, all layers
    listed) remains the mobile/reduced-motion variant unchanged.
  The layer *names* already tell this story (`processContent.ts` DAYS:
  foundation poured → doors open) — draw them.
  **RULING (2026-07-24, experiments critique): THE CUTAWAY supersedes the
  exploded stack.** The stage is a sliced-open building section — ten floors
  rising, built floors in solid hard-line ink, the ACTIVE day's room
  **glowing from inside** (`#c5baff` core feathering through `#efe6ff` —
  the page's one gradient moment), 2–3 tiny ink strokes of interior life
  (desk, lamp) in the lit room, ghost storeys above at ≤30% opacity. Steal
  Plan & Elevation's discipline for the annotations: 0.5–1px projection-
  style leader lines at 40% grey. Anti-cute law: architectural hard lines,
  thin strokes, generous air — never dollhouse-rounded. All prior laws
  (DAY_BAND state trigger, DrawSVG choreography 60/15/25, Friday seals,
  responsive flow-mode with per-day glyphs) transfer with floors replacing
  layers.
- **№ 04 · WHAT YOU'LL OWN.** Six paper-cream documents (SOW · REPO · DEMO ·
  ADR · DASH · RUNBOOK) dealt across the ruled desk per §4.5.5, from "OUR
  SIDE" to "YOUR SIDE"; YOURS chips in green-deep; tools as one quiet mono
  line inside the relevant artifact (never a section).
- **№ 05 · THE TERMS.** Five clauses (scope creep · AI-code trust ·
  seniority · ownership · aftercare), each: mono `CLAUSE 0n` + question
  (`display-md`) + two-sentence answer ending in a commitment + seal stamping
  per §4.5.1 (48H RE-SCOPE · REVIEWED · TESTED · SIGNED · SENIOR-ONLY TEAM ·
  YOUR REPO · DAY ONE · ON-CALL THROUGH RAMP). Hairline rules between
  clauses; no accordion — answers are always-open, crawlable DOM text.
- **№ 06 · YOUR MONDAY IS OPEN.** Billboard close on the hero's shader
  instrument (verbatim props §1.4). № label → "Your *Monday* is open." →
  three-things body → MagneticPill "Ship it now" + text link "Proof in code".
  HUD lands "MON — yours". ScrubScale to 1.03 on the headline.

---

# PART VII · /CONTACT-US PAGE SPEC — greenfield

## 7.0 · REDESIGN v2 (2026-07-24): "THE CONTRACT WRITES ITSELF" — supersedes the
## "Intake Desk" screen list in §7.1 and the calm-only budget in §7.2

**Why (dated rationale):** executed as specified, the Intake Desk read as a
well-mannered form page — polite next to /process's detonation and
construction. The client overruled the deliberate-calm clause: this page must
carry its own spectacle. §7.3 (form state matrix), §7.4 (ship checklist) and
§7.5 (accessibility) remain law; the screens and motion budget below replace
§7.1/§7.2.

**Governing invention v3 (2026-07-24, after dedicated contact-page research):
THE AGREEMENT THAT WRITES ITSELF — prose as OUTPUT, never as input.**
Research verdict on mad-libs/blank-in-sentence inputs: rejected (documented
AT failures — Roselli audit; mixed conversion history; dated by 2026). The
inversion keeps the spectacle and the accessibility: LEFT = standard
label-field form, editorial-large question typography, 3–5 fields step one
(name · work email · "what should exist in two weeks?"), progressive
disclosure for particulars (research: 3-field ≈ 23% vs 7-field ≈ 11%
conversion). RIGHT = the SPRINT AGREEMENT document composing itself live —
contract prose ("TGlobal will build ⟨answer⟩ for ⟨company⟩… plan back within
48 hours.") inks in per §4.5.7 as answers commit. Submit = Countersign &
send → LAB-03 flourish + RECEIVED stamp on the document.

Research-mandated additions (hard data): **48-hour response promise visible
above the fold beside the CTA** (2.6× close-rate spread between fast and
slow responders — our promise is contractual) · **dual co-primary paths:**
"Book the first call" styled link (booking converts +136% vs form-only;
iframe stays banned, link is legal) + the form, plus the mono email line ·
Project/Startup segmentation stays as the fork · trust markers = the seals
+ the H+48 clock, not team stock photos. NC-2 (the 48 Hours strip) is
VALIDATED as the page's differentiator (post-submit clarity is takeaway #10
in the research) and stays as specified.

**v3.3 RULING (2026-07-24, experiments critique): DOCUMENT DOMINANT is the
agreement centerpiece layout.** The contract sheet IS the stage (~70% of
viewport) with the three questions hanging in its LEFT MARGIN as editor's
queries — mono labels + ruled inputs with leader lines to the clause each
answer feeds. Guardrails from the critique: the lavender ground stays
visible as a ≥64px frame around the sheet (paper ON light, never paper AS
everything); margin inputs keep full 48px targets (widen the margin to earn
it); clause numbers in violet; ONE red seal max on the sheet; contract
prose `#03020b` at 500 against dotted placeholder-grey blanks — the
ink-density contrast IS the "writes itself" drama. Grafted from the killed
Manuscript variant: subtle human EDIT MARKS (one caret, one margin
underline flourish) as evidence a person read the draft — drawn in ink,
never a fourth typeface. The Manuscript and The Hand variants are
rejected; the two-column v3 layout becomes the mobile/fallback
arrangement.

**v3.1 refinements (juror-critique amendment 2026-07-24):**
1. **The signature line** — the agreement document carries a dotted
   signature line at its foot: "countersigned · ⟨………………⟩". On submit, the
   user's NAME inks onto it via the LAB-03 signature-stroke reveal, THEN
   the RECEIVED stamp lands 120ms later. This is what makes "Countersign &
   send" literal — without it the button metaphor dangles.
2. **One proof line** — a single mono ledger line under the dual-path row:
   "LATEST SHIP · ⟨case-study name⟩ — live in 14 days →" linking /work.
   (Research: trust markers lift conversion; one line, never a logo wall.)
3. **Mobile centerpiece collapse (was unspecified):** below 1024px the form
   leads; the agreement renders beneath it as a collapsed document header
   ("SPRINT AGREEMENT — DRAFT №1 · ⟨n⟩/3 clauses drafted ▸", 56px, cream)
   expanding on tap to the full sheet; the success state always shows the
   full signed document.
4. **v3.2 — THE OPEN WEEK (supersedes the mail-compose fallback; ops
   requirement 2026-07-24: real Google-Calendar-backed booking ON the page).**
   "Book the first call →" reveals an on-page **week spread** — the booking
   calendar as a planner artifact, never an iframe, never a third-party
   widget skin:
   - *Layout:* five ruled columns MON–FRI (mono day code + date chip per
     the house calendar-chip spec), 1px hairlines; a mono week label
     ("WEEK OF 27 JUL") with prev/next arrows (44px targets); beneath, a
     timezone ledger row: "IST (UTC+5:30) · detected — change" (mono link).
   - *Slots:* available = mono time cells ("14:00") on dotted rules that
     ink + violet-underline on hover/focus; unavailable = struck-through
     grey (never hidden — honesty is the brand); loading = dotted rules
     pulsing at ambient cadence. Slot data comes LIVE from the boss's
     Google Calendar via **the Google Calendar API directly** (freebusy +
     events.insert, our own slot engine — client decision 2026-07-24;
     build sheet: `docs/BOOKING-INTEGRATION.md`).
   - *Selection:* picked slot gets the calendar-chip treatment; a compact
     confirm row appears (name + email — pre-filled from the agreement
     blanks when already drafted) + pill "Confirm the call" → stamp
     choreography "BOOKED · TUE 29 JUL · 14:00 IST" (green-deep ink).
   - *The graft that unifies the page:* on confirmation, the booking INKS
     INTO THE AGREEMENT DOCUMENT as a new clause line ("First call: TUE 29
     JUL, 14:00 IST — calendar invite sent.") via §4.5.7 — both paths
     (book / draft) feed the same living document. This is part of the
     agreement mechanic, not a new registry invention.
   - *Motion:* slot cells ink-in staggered 0.045s per column on reveal;
     week swap = §4.5.6 opacity grammar (no slides); double-booking race
     handled by re-validating the slot on confirm (failure = inline "that
     slot just went — the week refreshed" + refreshed spread, nothing
     lost). Reduced-motion: final states, instant swaps.
   - *A11y:* the spread is a `grid` with proper day/time headers; slots
     are buttons with full accessible names ("Tuesday 29 July, 14:00,
     available"); timezone changes announce via the page's single polite
     live region.
5. **Ops dependency, contractual:** the H+0 beat ("auto-ack within a
   minute") requires the Web3Forms auto-response to be configured before
   this page ships — the page may not promise what the inbox doesn't do.

- **NC-1 · THE DOCUMENT (hero = form = page).** Full-viewport cream sheet
  (§5.3 document anatomy at page scale: mono header `TGLOBAL · SPRINT PLAN —
  DRAFT №1`, margin rule, folio). Contract prose set large (display-md scale,
  ink, 1.4 line-height) with underlined blanks inline:
  *"TGlobal will build ⟨what should exist in two weeks?⟩ for ⟨your company⟩,
  constrained by ⟨what's fixed — budget, stack, deadline?⟩. "Shipped" will
  mean ⟨when do you call it live?⟩. The sprint runs MON ⟨date⟩ → FRI ⟨date⟩
  at a fixed cost, in your repo from day one. Send this draft — the finished
  plan is back on ⟨your work email⟩'s desk within 48 hours."*
  Blanks: ruled-underline inputs per §7.3 (focus flow moves blank-to-blank;
  filled blanks re-ink from placeholder-grey to ink; dates computed live).
  Mode fork = two contract-header checkboxes (`PROJECT` / `STARTUP`) that
  swap one clause; remaining CTA.tsx fields (role, phone, revenue/stage)
  live in a quiet "particulars" block at the sheet's foot, mono-numbered.
  Margin annotations: clause numbers + the three seals. Submit = violet pill
  `Countersign & send` → signature-stroke reveal (LAB-03) + `RECEIVED · PLAN
  IN 48H` stamp lands on the document; failure keeps every inked blank.
- **NC-2 · THE 48 HOURS (what happens after send).** The anxiety-killer no
  agency shows: a ruled hour-strip 0→48 (horizontal on desktop, vertical
  rail mobile) with six mono-stamped beats: H+0 "Draft lands. Auto-ack in
  your inbox." · H+2 "A senior engineer reads it — no handoffs, no SDRs." ·
  H+12 "Architecture sketch + risk log drafted." · H+24 "Scope cut to a
  two-week vertical slice." · H+36 "Fixed price attached. One page." ·
  H+48 "Sprint plan on your desk. Your Monday is open." Ledger rows (email
  · LinkedIn · Instagram · hours) sit quietly beneath the strip.
- **NC-3 · CLOSE.** Keep "The plan costs *nothing*." billboard (C-5 Refined)
  verbatim.

**Motion budget v2:** the page earns ONE theatrical system — the contract:
ink-in per blank (§4.5.7), blank-to-blank focus underline draws, the
countersign+stamp finale, and a scrubbed hour-strip progress line in NC-2.
Still no pin, no shader, ≤ 10 ScrollTriggers; CharSplit/RotatingWord/
Spotlight remain banned here. Hero contract prose is SSR text (the blanks
render with placeholder text server-side — fully crawlable sentence).

Route to create: `src/app/contact-us/` . Copy bank: `docs/CONTACT-COPY.md`
(already drafted, voice-tested). Registered mechanics (new, this page only):
**live document composition** + **calendar promise**. Form backend: the
existing Web3Forms two-stream setup and field schemas from `CTA.tsx`
**verbatim** (Project: revenue ₹ Cr select; Startup: five-stage select;
common: name/email/company/role/linkedin; phone via CountryPicker with
per-country digit validation; subject prefixes `[Project]`/`[Startup]`).

## 7.1 Screens

- **C-1 · HERO (№ 01 · YOUR MOVE).** `display-xl` "Start your *Monday*."
  (Monday = the serif-italic accent). Answer-first extractable lede
  (offer + price model + 48h promise) as SSR DOM text — this is the AI
  citation surface, first 30% of the page. Direct email path visible without
  scroll (`growth@tglobal.in`, mono, underlined). `.lavender-wash` field, NOT
  `.hero-stripes` (reserved for home). No pill badge, no twin CTAs.
- **C-2 · THE INTAKE (№ 02, centerpiece — NOT pinned).**
  *Layout (≥1024px):* 12-col shell — form = cols 1–7, sheet = cols 9–12
  (one gutter column of air between). The sheet is `position: sticky; top:
  ~96px` **within C-2 only** (it stops at the section's end; no fixed
  positioning); its height is content-driven (~4:5 portrait feel), never
  taller than `calc(100svh − 128px)`.
  *Mode fork:* a two-segment control above step 01 — `radiogroup` semantics,
  two 48px-tall segments (`PROJECT — an established company` / `STARTUP — a
  founder racing a runway`), mono labels, 1px ruled underline moving to the
  active segment (nav-link draw grammar, 0.35s). Selection persists across
  steps; switching modes after step 1 keeps common fields, clears
  mode-specific ones with the standard error-space rules.
  *Steps:* mode fork → goal → constraint → "shipped" → details; one question
  visible at a time, ≤5 fields; step chips in mono with
  `aria-current="step"`; fields use the ruled-underline style per §7.3;
  schemas from `CTA.tsx` verbatim.
  *The intake sheet (right):* paper-cream document object (§5.3): mono header
  row `TGLOBAL · SPRINT INTAKE` + hairline; a left margin rule 24px from the
  edge (notebook grammar); four numbered answer rows (mono `01–04` labels,
  dotted 1px rules ~44px row height) that ink-in per §4.5.7; faint
  `.dot-grid-bg` watermark at ~40% of its usual alpha; folio line at the foot
  (`TGLOBAL · INTAKE · P.1/1`). **Calendar tile:** inside the sheet above the
  folio — 64×72px bordered mono tile (day-of-week cap, large date numeral,
  month) + caption "sprint plan lands before this Monday", computing the real
  next Monday client-side (SSR renders the tile frame + caption; the date
  hydrates — never SSR a computed date into crawlable copy).
  *Sheet lifecycle:* mounts with all rows dotted (empty state is designed,
  not blank). A row inks-in on field **blur with valid value** (per-line mask
  reveal 150–250ms); edits re-ink the single affected line only; the calendar
  tile is static after hydration. Sheet updates are announced via ONE polite
  live region outside the form. On submit success: stamp `RECEIVED · PLAN IN
  48H` (green-deep ink, §4.5.1 interactive numbers) onto the sheet, then the
  clock line ("The 48-hour clock started at ⟨HH:MM⟩") replaces the caption;
  focus moves to the confirmation heading. On failure: inline error + mono
  email fallback line; the sheet keeps every inked answer.
  *Below 1024px:* the sheet collapses to a **one-line mono summary bar**
  directly above the form (not sticky): `INTAKE · ⟨n⟩/4 · MON ⟨date⟩`,
  44px tall, hairline top+bottom. The full sheet renders once more in the
  success state.
  *Deliberate-calm clause:* the sheet is document-of-record craft — margin
  rule, folio, watermark — NOT spectacle. Its drama is the ink-in. Nothing
  else on this page may animate while a line is inking.
- **C-3 · THE TERMS, ABRIDGED (№ 03).** Three seal+line units (48H RE-SCOPE ·
  YOUR REPO · DAY ONE · SENIOR-ONLY TEAM) in a flex row, 32px gaps,
  left-aligned, each unit = seal above one `body-sm` sentence; hairline rule
  above and below the row. Below 768px the units stack vertically, 24px gaps.
  Link "Read all five terms → /process". Quiet: no wash, white paper.
- **C-4 · ELSEWHERE (№ 04).** Mono ledger: two-column grid rows (label
  column 160px `.editorial-label`; value flexes, `body-sm` in mono), 56px row
  height, 1px rule between rows, left-aligned. Rows: EMAIL · LINKEDIN ·
  INSTAGRAM · HOURS ("IST (UTC+5:30) · Fridays are demo days."). Values must
  match `layout.tsx` Organization schema (`growth@tglobal.in`, LinkedIn +
  Instagram sameAs). No map, no office photos, no icon grid.
- **C-5 · CLOSE (№ 05).** Light billboard on the `.lavender-wash` recipe
  (bookends C-1). "The plan costs *nothing*." + de-risk body + primary pill
  "Start the intake" (plain Lenis scrollTo → C-2; this page has no pins, so
  no pin-aware handling applies) + text link "Proof in code → /work".
  (Charter note: the "Your Monday is open" line belongs to /process №06,
  whose CTA leads HERE — repeating it would be circular.)

**C-1 micro-spec:** section anatomy per §3.1; lede sits one `body-lg`
line-height below the H1 block; the email path is a mono `body-md` link, 1px
underline at 3px offset, hover → `--color-primary` text + underline, standard
`.focus-ring`; 48px target.

## 7.2 Page motion budget ("calm", in numbers)

No pin. No shader. No Sprint HUD (process-exclusive furniture; this page
inherits §3.2 core furniture only). ≤ 8 ScrollTriggers. Hero reveal within the 800ms contract;
steps per §4.5.6; sheet ink-in per §4.5.7; seals per §4.5.1. Everything else
is AnimateIn — **capped for this page at 0.6s duration / 16px rise** (vs the
site's 0.7s/28px), list stagger ≤ 0.045s. Banned on this page even though
legal elsewhere: CharSplit, RotatingWord, Spotlight, marquee, HorizontalPin.
"Calmer than /process" means exactly this budget — the ink-in is the only
theatrical moment, and nothing animates concurrently with it.

## 7.3 Form state matrix (every cell must be designed, not defaulted)

| State | Field | Spec |
|---|---|---|
| Default | input | ruled-underline style (1px `--color-border`), mono field number, 48px min target |
| Focus | input | underline thickens to 1.5px `--color-primary` + `.focus-ring` on the control; label ink |
| Filled/valid | input | value ink; NO green checkmark (checkmarks only for async checks — none here) |
| Error | input | 1.5px `--color-accent-warm` underline + icon + text via `aria-describedby` (never aria-live on the same node — double announcement); error space pre-reserved (no CLS); validate on blur, never keystroke |
| Step invalid on Next | step | focus moves to first invalid field; step chip gains warm underline |
| Submitting | form | LogoLoader in the pill (existing pattern), fields inert |
| Success | sheet | stamp choreography → clock line; focus moves to the confirmation heading |
| Failure | form | inline message + mono email fallback line; nothing disappears |

## 7.4 Ship-integration checklist (route wiring — all must land with C-1..C-5)

- Navbar: add `Contact` → `/contact-us` to links; point the `Start Building`
  pill at `/contact-us`; delete the stale "/contact is pending" comment.
- Footer: `Contact Us` quick-link `#talk-to-us` → `/contact-us`.
- /process billboard: `BILLBOARD.primaryHref` `"/#talk-to-us"` →
  `"/contact-us"` (`processContent.ts`).
- Home `#talk-to-us` section: stays (home's own close); the new page is the
  canonical destination for nav/CTA traffic.
- `sitemap.ts`: add the route. `layout.tsx`: add `contactPoint` to the
  Organization schema. Page metadata + ContactPage/Breadcrumb schema per
  `docs/CONTACT-COPY.md`.

## 7.5 Accessibility specifics

`aria-current="step"` on chips · step transitions opacity-only with focus set
pre-fade · native `<dialog>` if any modal ever appears · VirtualKeyboard-safe:
active input stays in the lower 40% of the viewport on mobile ·
`useReducedMotion` behind `useMounted` · sheet updates announced via a single
polite live region OUTSIDE the inputs (one region, not per-field).

---

# PART VIII · CONTENT & SEO LAW

1. **Voice test (every line):** could a buyer paste it into an internal email
   as a reason to pick us? Short declaratives. Named days. Named numbers.
   Kill philosophy, "we care", anything unverifiable.
2. **SSR everything that sells** — ~69% of AI crawlers execute zero JS. Value
   props, days, numbers, commitments exist as server-rendered DOM text;
   motion layers on top and never *creates* text. No text-in-canvas/SVG-only.
3. **Answer-first + top-30%** — ~55% of AI citations pull from a page's first
   30%. Openers state the whole offer plainly. Chunk 120–180 words.
4. **Quotable commitments as DOM text/headings** — "Sprint plan back in 48
   hours" · "Your repo from day one" · "Friday deploy, Sunday on-call." They
   are simultaneously the citation surface and the conversion copy.
5. **Schema:** Organization (site-wide, + `contactPoint` when /contact-us
   ships) · Service (/process) · ContactPage + Breadcrumb (/contact-us) ·
   WebPage/Breadcrumb (existing). **Dead — never ship:** HowTo (2023), FAQ
   rich results (2026), llms.txt (~0.1% of AI crawler traffic).
6. Metrics as semantic HTML, never images. Titles/OG per page.

---

# PART IX · THE BANNED LIST (each with its "why")

*Amendment 2026-12-30 (owner decision, /blog only):* **stock photography is
permitted on blog posts** as covers and in-body images, under these
conditions: CC0 or public-domain only, found via Openverse
(`scripts/blog-image.mjs`, StockSnap + Rawpixel sources); self-hosted WebP
≤ 1600px wide under `public/blog/<slug>/`; credited under the image; prefer
objects, spaces and materials over posed people. Everywhere else on the
site the ban below still applies. Posts without a photo get generated
"ledger of days" cover art (`src/components/blog/PostCover.tsx`).

**Identity slop** — *because these are the statistical average of every AI
template and instantly read as unchosen:* Inter/Space Grotesk defaults ·
purple-to-indigo-on-dark gradients (our violet lives on paper) · centered
hero + pill badge + twin CTAs · three identical feature cards ·
icon+label+blurb triplets · emoji as icons · glassmorphism · formulaic bento
grids · marquee logo walls as content · stock photography · cool grey-blue
neutrals (all greys warm — §1.1).

**Motion slop** — *because motion that isn't information erodes the one
mechanic that IS:* scroll-jacking · typewriter outside the terminal-garnish
register · scramble outside terminal garnish · cursor-follow blobs · parallax
per-section · decorative WebGL · continuous glow/box-shadow repaint loops ·
pinning as default · directional slide-carousels in the form wizard.

**Copy slop** — *fails the §VIII voice test by definition:* "we craft digital
experiences" · "transform your vision" · "elevate your brand" · "we'd love to
hear from you" · philosophy paragraphs.

**Structural slop** — *violates bookends, ownership of motifs, or crawlers:*
dark full-bleed CTA cards · rainbow accent labels · tool-logo walls ·
us-vs-them flat tables (the Fork is kinetic for this reason) · FAQ accordions
hiding answers from crawlers · chat widgets · Calendly iframes (styled link
fine) · CAPTCHA theater on step one · map embeds.

**Boundary rules (so the list can be enforced, not argued):** a grid is
"formulaic bento" when ≥3 cells share identical span AND identical card
anatomy — asymmetric editorial grids are fine. A logo strip is a "logo wall"
when it is non-interactive filler — logos inside a named object (tool line in
an artifact, client row with links) are fine. Typewriter/scramble are legal
ONLY inside the terminal-garnish register (mono, commit-line context).

---

# PART X · QA GATES & ENFORCEMENT

A beat is "done" only when: `npm run preflight` clean (= `tsc --noEmit` +
eslint) · `npm run sweep -- <route>` passes (= Playwright screenshots at 9
real-device viewports, 280px→1920px, in BOTH motion states + axe checks;
motion-on/off must render identically) · real-Firefox check for anything with
filters/masks/scroll-timelines · mid-Android feel check on pins · schema
validates · copy passes the voice test · no banned-list hit.

Rendering floor note: `html` already ships `-webkit-font-smoothing:
antialiased` (`globals.css:121`) — display type depends on it; don't remove.

**Enforcement clause.** Every screen is a configuration of the tokens, voices,
patterns, and primitives above. Needing a new primitive, color, easing, badge
style, or button variant is a red flag: **stop and amend this file first**,
with a dated rationale (as §VI pacing law and §VII C-5 do). Facts marked with
file:line were extracted 2026-07-24 — re-verify after major refactors;
research claims re-verify after ~2026-10.
