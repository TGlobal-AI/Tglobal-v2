# AI-Generated Media — Production Scripts & Law

> Drafted 2026-07-24, companion to DESIGN.md (§3.3 texture doctrine, §4.1
> motion doctrine, §IX banned list). Tool free-tier facts verified
> 2026-07-24 via adversarial research — re-verify after ~2026-10.

## Why AI media wasn't on the pages yet (and what changes)

1. **License wall:** every verified top-tier video free plan is watermarked
   and/or non-commercial (Veo via Flow: visible watermark + personal-only;
   Kling free: watermarked 720p; Hailuo free: watermarked one-time credits).
   Client-facing use needs Kling Standard (~$7/mo) or open-weights **Wan 2.2
   (Apache-2.0)** run on free Colab. Images are already solved: **Gemini app
   free tier is commercial-safe** (20 Nano Banana 2/day + 2 NB Pro/day).
2. **Motion doctrine:** autoplay background video is "motion that isn't
   information" — banned. The sanctioned form is **scroll-scrubbed media**:
   frames driven by scroll position are deterministic and read as time —
   exactly the site's governing invention.
3. **Aesthetic law:** photoreal AI filler (smiling teams, fake offices)
   reads as stock photography — banned. AI media must be **atmosphere
   (light, paper, material)** or **narrative sequence with a script**, never
   photographic filler.

Three sanctioned formats follow. Each asset ships with a full script — no
"generate something nice".

---

## FORMAT A — Baked stills (ship first; zero risk)

Tool: **Gemini app** (Nano Banana Pro for the 2K finals — 2/day, plan the
queue). Draft iterations: Pollinations (free, keyless, ~1024px — drafts
only, never finals). Brand type is NEVER generated — AI makes the backdrop;
type/logo composite in code (Satori/OG template) or design tools.

### A-1 · OG-image backdrop set (1200×630 → generate at 2K, downscale)
One prompt family, three variants. **Base prompt:**
> Minimal abstract backdrop, 90% warm white paper (#fbf8f1 to #ffffff), a
> soft pale-lavender wash (#e7dffd) entering from the lower left, a faint
> warm peach glow (#f5ddd4) upper right like dawn light on paper, extremely
> desaturated, airy, smooth tonal transitions, no objects, no text, no
> texture artifacts, editorial print feel.

- **A-1a `/` (home):** base prompt + "a whisper of one thin diagonal light
  band crossing the upper third". Overlay in code: wordmark + "Spec Monday.
  Live in two Fridays."
- **A-1b `/process`:** base + "the lavender wash forms a very subtle 10-step
  horizontal gradation, like ten pages fanned edge-on, barely visible".
  Overlay: "How we work" + the two-Fridays line.
- **A-1c `/contact-us`:** base + "a faint rectangular lighter patch
  center-right suggesting a single sheet of cream paper (#fdfaf2) lying on
  the surface, edges soft". Overlay: "Start your Monday."
- Negative (all): text, letters, watermark, logo, people, hands, objects,
  furniture, saturated purple, blue tint, noise, banding.
- Spec: AVIF + WebP fallback, ≤ 120KB each, filenames `og-home`,
  `og-process`, `og-contact`.

### A-2 · Reduced-motion / Firefox hero bake (/process)
The live MeshGradient's static twin for parity screenshots and any
no-WebGL fallback. Generate 1920×1080 from PROCESS_COLORS exactly:
> Smooth abstract gradient field: noon white (#ffffff) center-top melting
> through pale lavender (#f8f3ff, #efe6ff) with one soft dawn-peach pool
> (#f5ddd4) low-left and the deepest lavender (#d5c8ff) feathering the
> corners; silky, grain-free, no shapes, no banding, like soft daylight
> through frosted glass onto paper.
Then overlay the house FilmGrain in code (never generate grain). Export
WebP ≤ 200KB as `process-hero-bake.webp`. Acceptance: side-by-side with the
paused shader at 50% zoom, a juror shouldn't be sure which is which.

### A-3 · Rejected: AI paper texture
Tested 2026-07-24; generators add wrinkles/folds. The procedural SVG
FilmGrain + `.dot-grid-bg` remain the law. Do not retry without cause.

---

## FORMAT B — Scroll-scrubbed frame sequence (the flagship candidate)

**Status: REGISTERED CANDIDATE, not yet assigned to a page.** /process and
/contact-us have their governing inventions (DESIGN.md §4.2.8 registry); this
mechanic may not displace them. Legal homes: a future home-hero rework, a
/work case-study header, or /about. Deployment needs a DESIGN.md amendment
naming the page.

### B-1 · "The First Monday" — dawn-to-noon over a worktable
**Narrative job:** the sprint's promise as light — the same story the
/process shader tells, made physical.

**Shot script (single locked shot, 10s master):**
- Camera: locked-off top-down 15° tilt on a warm-paper worktable surface,
  nothing on it but a single cream sheet (the SOW) and a thin ruler edge at
  frame right. No hands, no people, no brand type.
- 0.0–2.5s (frames 1–30): near-dark lavender pre-dawn (#d5c8ff shadows);
  the sheet barely legible; a cool soft light rises from frame left.
- 2.5–5.0s (31–60): dawn — the peach pool (#f5ddd4) sweeps across the
  table; the sheet's shadow shortens; light temperature warms.
- 5.0–8.0s (61–96): morning — lavender lifts to #efe6ff/#f8f3ff; a subtle
  hard light edge (window mullion shadow) crosses and clears the sheet.
- 8.0–10.0s (97–120): noon — near-white (#ffffff) even light; the sheet
  sits crisp, shadowless. Hold 1s.
- Grade: desaturate 20%, lift blacks to #1a1233 minimum, no camera motion,
  no flicker (temporal consistency is the acceptance bar — regenerate any
  segment that shimmers).

**Generation path:** Wan 2.2 image-to-video on free Colab (Apache-2.0 —
license-clean) seeded from an A-2-style still, 2–3 clips stitched; or Kling
Standard ($7/mo, commercial) text-to-video in two 5s halves.
**Delivery:** extract 120 frames → AVIF sequence 1600×900 (WebP fallback),
≤ 40KB/frame target, lazy-chunked preload (first 24 frames eager, rest on
idle); canvas scrub bound to scroll progress. Reduced-motion/Firefox-risk
fallback: final frame as static WebP. Mobile: 60-frame 960×540 variant.

---

## FORMAT C — Off-site brand motion (no site laws apply; free tiers OK if
watermark acceptable, else Kling Standard)

### C-1 · "Ninety Days Falls" — 15s teaser (social)
- 0–3s: a wall of 91 pale ghost day-cells (13×7) in lavender half-light,
  labels barely readable: meeting, deck v4, sync, review…
- 3–7s: one violet pulse hits the center cell (0.5, 0.47); cells detonate
  outward in a slow shockwave, tumbling toward camera, motion-blurred.
- 7–11s: in the cleared air, light sweeps dawn-peach → noon-white.
- 11–15s: hold on empty bright paper; (type overlaid in edit, not
  generated): "We crush it to two weeks." → wordmark.
- Aspect: 9:16 + 1:1 crops; grade to PROCESS_COLORS; no music baked (add in
  edit); text always composited, never generated.

### C-2 · "Ten Days" — 20s build (social)
Per-second storyboard mirrors the isometric elevation (DESIGN.md §VI №03):
an ink line-drawing assembles a structure layer by layer on paper — 2s per
layer for days 01–05 (foundation → first light glows lavender at 10s), 1.5s
per layer 06–10; final 2s: "doors open" — the drawing's door swings and the
frame floods noon-white. Overlay day codes MON W1 → FRI W2 in JetBrains
Mono in the edit. This one can be pure DrawSVG screen-capture instead of AI
gen — prefer that (sharper, free, on-brand); AI only if a textured
"paper film" look is wanted.

---

## Integration laws (recap, binding)

- Media never carries selling text — SSR DOM text law (DESIGN.md §VIII.2).
- Scrubbed sequences are deterministic (scroll-driven), pause-free, with a
  designed final-frame fallback (reduced-motion parity).
- Every asset states its license path in the PR description (tool + plan +
  date). Watermarked output never ships on tglobal.in.
- Drafts on Pollinations; finals on license-clean paths only.
