"use client";

import { useEffect, useRef } from "react";
import { useScroll } from "framer-motion";

import {
  armScrollGovernor,
  disarmScrollGovernor,
} from "@/components/primitives/SmoothScrollProvider";
import { isNavigating } from "@/lib/navSignal";
import { useMounted } from "@/lib/useMounted";
import { FIELDS, PARTICLE_COLORS } from "./data";

/* InkAssembly v2 — "GATHERED → SCATTERED → ONE".
   ─────────────────────────────────────────────────────────────
   Twelve field tokens perform the capabilities argument (2026-08-05
   rulings: the boss's twelve fields, entry gathered center-and-big,
   spread wide, idle drift, then unite into a single screen-spanning
   claim):

     0.00–0.10  the section title "Our Capabilities" stands SOLID:
                real DOM text, plain and crisp, center stage
     0.10–0.34  the title dissolves — a LONG shimmer: every dot
                materializes on its own seeded delay while the crisp
                text recedes beneath (registered dot-for-glyph
                against the measured title element)
     0.34–0.58  the dots SPLIT — each particle leaves on its own
                slight delay, so the title sheds ink progressively
                and re-forms as the twelve tokens at their stations
     0.34–0.90  ROAM — each token floats as one body on its own
                two-sine path from the moment it leaves the title
                until it commits to the claim; particles also wander
                on gentle time-based sines (the only time-driven beat,
                same license as ProcessHero's motes), amplitude
                belling in and out of the band
     0.74–0.93  UNITE — every particle flies its curved path into the
                claim; swirl peaks mid-flight; the violet particles
                wear ink until they commit to becoming the period
     0.91–1.00  handoff: canvas crossfades to the REAL headline,
                "Our nervous system." on one line sized to span the
                screen, registered to the h2's measured geometry

   Truth layers:
     • Claim + support line are REAL SSR DOM text under an
       aria-hidden canvas; the twelve fields live as an sr-only
       list (the visible ledger was removed by ruling) so screen
       readers and crawlers still receive them.
     • Reduced motion / pre-JS: canvas never paints; settled
       composition identical. The rAF loop writes ref styles only.

   Laws: ink + violet only (violet exclusively the final period),
   no blur/glow/shadow, canvas 2D fills (Firefox-safe), seeded
   deterministic layout, device-tiered particle caps. */

/* 480svh: the governor slows the wheel while the section is on
   stage, and the tall run gives the solid→dots→split arc several
   viewports of dwell — the dissolve alone owns more than one. */
const STAGE_HEIGHT = "480svh";

const TOKENS = FIELDS.map((f) => f.token);
const TITLE_TEXT = "Our Capabilities";
const CLAIM_TEXT = "Our nervous system";
const SUPPORT_TEXT = "We don't wire six tools together.";

/* Scattered stations for the twelve tokens — a loose asymmetric
   constellation (fractions of stage size), no grid, no diagram. */
const ANCHORS: readonly { x: number; y: number }[] = [
  { x: 0.18, y: 0.16 },
  { x: 0.5, y: 0.12 },
  { x: 0.82, y: 0.17 },
  { x: 0.12, y: 0.36 },
  { x: 0.62, y: 0.3 },
  { x: 0.88, y: 0.4 },
  { x: 0.3, y: 0.5 },
  { x: 0.72, y: 0.55 },
  { x: 0.15, y: 0.68 },
  { x: 0.45, y: 0.74 },
  { x: 0.78, y: 0.78 },
  { x: 0.32, y: 0.88 },
] as const;

const INK = PARTICLE_COLORS[1];
const VIOLET = PARTICLE_COLORS[0];

/* The dark interlude.
   ─────────────────────────────────────────────────────────────
   The title's ink pools into a drop, the drop floods the stage,
   the twelve fields read as light ON that ink, and the ink drains
   again as they unite into the claim. The flood colour is INK
   itself, not pure black: the darkness is the writing, and #0A0A14
   is already the palette's darkest value — inventing a second
   near-black would be a new colour for no gain.

   PAPER is sampled from the page ground so the inverted particles
   sit on the same value the section normally writes on. */
const PAPER = "#FAF7F2";

const GATHER_IN = 0.24; // ink starts pooling toward the drop
const GATHER_OUT = 0.34; // …and is released as the tokens split
const FLOOD_IN = 0.34; // darkness begins to rise
const FLOOD_FULL = 0.5; // fully dark
const DRAIN_IN = 0.84; // darkness drains only once the claim has formed
const DRAIN_OUT = 0.94; // paper again, under the plain headline

/* The veil. A crossfade between ink-on-paper and paper-on-ink must
   pass through the moment both are the SAME grey — and there the
   words disappear completely, which is the opposite of the point.
   So the ink is not recoloured in view: it is absorbed as the dark
   rises and re-emerges as light once the dark is up. That is also
   what the section is meant to say — the ink becomes the ground —
   and it is why the fields read as arriving from nothing.

   VEIL_BAND is how wide a band of ground-tone counts as ambiguous:
   the ink is fully hidden at the midpoint and fully present once the
   ground has committed to either paper or dark. Wider = a longer,
   gentler dissolve either side of the turn. */
const VEIL_BAND = 0.42;

/* Photosensitivity guard. The flood is scroll-driven, so a hard
   flick of the wheel would otherwise swing the whole viewport from
   paper to ink within a frame or two — a ~96% luminance change at a
   rate an audit flagged as unsafe for photosensitive users. Capping
   the per-second delta keeps the transition scroll-led while making
   it impossible to whip: a full swing can never take less than
   ~1/0.55 ≈ 1.8s however violently someone scrolls. */
const MAX_FLOOD_DELTA_PER_SEC = 0.55;

interface Particle {
  ox: number; // origin: a pixel of the big centered title
  oy: number;
  sx: number; // scattered station position
  sy: number;
  word: number; // which token this ink belongs to (word-unit wander)
  bx: number; // claim (target) position
  by: number;
  delay: number;
  size: number;
  violet: boolean;
  phase: number;
}

/* Deterministic LCG — layout must not shimmer between visits. */
function makeRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smoothstep = (t: number): number => t * t * (3 - 2 * t);
const easeInOut = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Sample dark pixels of `text` drawn at `font`, centered on (cx, cy). */
function sampleText(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  font: string,
  cx: number,
  cy: number,
  step: number,
): { x: number; y: number }[] {
  ctx.clearRect(0, 0, w, h);
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.fillText(text, cx, cy);
  const img = ctx.getImageData(0, 0, w, h).data;
  const pts: { x: number; y: number }[] = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (img[(y * w + x) * 4 + 3]! > 128) pts.push({ x, y });
    }
  }
  return pts;
}

export default function InkAssembly() {
  const mounted = useMounted();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const inViewRef = useRef(false);
  const reduceRef = useRef(false);
  const floodRef = useRef<HTMLDivElement>(null);
  /* Rate-limited darkness, and the timestamp it was last advanced. */
  const floodNowRef = useRef(0);
  const lastTsRef = useRef(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    if (!canvas || !stage) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReduce = () => {
      reduceRef.current = still.matches;
      if (still.matches) {
        canvas.style.opacity = "0";
        if (titleRef.current) titleRef.current.style.opacity = "0";
        if (finaleRef.current) finaleRef.current.style.opacity = "1";
        /* The interlude is animation, and the reduced-motion reader
           never enters it. Zeroed explicitly because the draw loop —
           which is what normally drives this — is skipped entirely
           for them, so a stale value would otherwise persist. */
        if (floodRef.current) floodRef.current.style.opacity = "0";
        floodNowRef.current = 0;
      }
    };
    syncReduce();
    still.addEventListener("change", syncReduce);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      still.removeEventListener("change", syncReduce);
      return;
    }

    let disposed = false;

    const build = async () => {
      await document.fonts.ready;
      if (disposed) return;
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      const narrow = w < 720;
      const step = narrow ? 4 : 3;
      const cap = narrow ? 2400 : 6000;
      /* ctx.font cannot resolve CSS var(); read the computed family
         off the stage (it inherits the site's Albert Sans). */
      const family =
        getComputedStyle(stage).fontFamily || "system-ui, sans-serif";
      /* Twelve tokens: smaller per-word type than v1's five. */
      const wordPx = Math.max(17, Math.min(32, w * 0.024));

      /* Registration: sample the claim with the REAL h2's measured
         geometry and metrics so the 0.86 handoff cannot jump. */
      const h2 = finaleRef.current?.querySelector("h2");
      const h2Rect = h2?.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      const h2Style = h2 ? getComputedStyle(h2) : null;
      const claimPx = h2Style
        ? parseFloat(h2Style.fontSize)
        : Math.max(30, Math.min(170, w * 0.094));
      const claimCx = h2Rect
        ? h2Rect.left - stageRect.left + h2Rect.width / 2
        : w * 0.5;
      const claimCy = h2Rect
        ? h2Rect.top - stageRect.top + h2Rect.height / 2
        : h * 0.47;

      /* Sources: twelve tokens at their stations; remember which
         station each point belongs to for the gather math. */
      const sources: { x: number; y: number; word: number }[] = [];
      TOKENS.forEach((token, i) => {
        const a = ANCHORS[i]!;
        const pts = sampleText(
          octx,
          w,
          h,
          token,
          `600 ${wordPx}px ${family}`,
          a.x * w,
          a.y * h,
          step,
        );
        for (const p of pts) sources.push({ ...p, word: i });
      });

      octx.letterSpacing = h2Style ? h2Style.letterSpacing : "normal";
      const claim = sampleText(
        octx,
        w,
        h,
        CLAIM_TEXT,
        `600 ${claimPx}px ${family}`,
        claimCx,
        claimCy,
        step,
      );
      const claimWidth = octx.measureText(CLAIM_TEXT).width;
      const period = sampleText(
        octx,
        w,
        h,
        ".",
        `600 ${claimPx}px ${family}`,
        claimCx + claimWidth / 2 + claimPx * 0.14,
        claimCy,
        Math.max(2, step - 1),
      );
      octx.letterSpacing = "normal";

      /* The big centered title the section opens on — its ink is
         the source of everything. Sampled from the REAL title
         element's measured box so the solid→dots crossfade is
         registered dot-for-glyph. */
      const titleEl = titleRef.current;
      const tRect = titleEl?.getBoundingClientRect();
      const tStyle = titleEl ? getComputedStyle(titleEl) : null;
      const titlePx = tStyle
        ? parseFloat(tStyle.fontSize)
        : Math.max(30, Math.min(165, w * 0.095));
      const titleCx = tRect
        ? tRect.left - stageRect.left + tRect.width / 2
        : w * 0.5;
      const titleCy = tRect
        ? tRect.top - stageRect.top + tRect.height / 2
        : h * 0.45;
      if (tStyle) octx.letterSpacing = tStyle.letterSpacing;
      const title = sampleText(
        octx,
        w,
        h,
        TITLE_TEXT,
        `600 ${titlePx}px ${family}`,
        titleCx,
        titleCy,
        step,
      );
      octx.letterSpacing = "normal";

      const rng = makeRng(7331);
      const keyOf = (p: { x: number; y: number }) => p.x + p.y * 0.35;
      title.sort((p, q) => keyOf(p) - keyOf(q));
      sources.sort((p, q) => keyOf(p) - keyOf(q));
      claim.sort((p, q) => keyOf(p) - keyOf(q));

      const inkCount = Math.min(
        title.length,
        sources.length,
        claim.length,
        cap,
      );
      const parts: Particle[] = [];
      const oriStride = title.length / inkCount;
      const srcStride = sources.length / inkCount;
      const tgtStride = claim.length / inkCount;
      for (let i = 0; i < inkCount; i++) {
        const o = title[Math.floor(i * oriStride)]!;
        const s = sources[Math.floor(i * srcStride)]!;
        const t = claim[Math.floor(i * tgtStride)]!;
        parts.push({
          ox: o.x,
          oy: o.y,
          sx: s.x,
          sy: s.y,
          word: s.word,
          bx: t.x,
          by: t.y,
          delay: rng() * 0.55 + (s.x / w) * 0.25,
          /* Sized against the sampling step, not by eye. Glyphs are
             sampled every 3-4px, so 1-2px dots inked only ~18% of the
             letterform and the words read as light grey however dark
             the ink was. ~2.4px average lands near 55% coverage: dense
             enough to read at a glance, still visibly made of dots. */
          size: 1.9 + rng() * 1.0,
          violet: false,
          phase: rng() * Math.PI * 2,
        });
      }
      const periodCap = Math.min(period.length, 140);
      for (let i = 0; i < periodCap; i++) {
        const o = title[Math.floor(rng() * title.length)]!;
        const s = sources[Math.floor(rng() * sources.length)]!;
        const t = period[i]!;
        parts.push({
          ox: o.x,
          oy: o.y,
          sx: s.x,
          sy: s.y,
          word: s.word,
          bx: t.x,
          by: t.y,
          delay: 0.85 + rng() * 0.15,
          size: 2.0 + rng() * 1.1,
          violet: true,
          phase: rng() * Math.PI * 2,
        });
      }
      particlesRef.current = parts;
    };

    /* ── One frame. Scroll owns the acts; time owns only the drift
       wander inside its band (the motes license). ── */
    const draw = (p: number, tMs: number) => {
      const rect = stage.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      /* Solid title → dots: the real element fades as its particle
         double fades in, dot-registered. */
      /* The long shimmer: raw dissolve progress feeds both the
         receding solid title and each dot's own staggered arrival. */
      const dissolveRaw = clamp01((p - 0.1) / 0.24);
      if (titleRef.current) {
        titleRef.current.style.opacity = (
          1 - smoothstep(dissolveRaw)
        ).toFixed(3);
      }
      const handoff = smoothstep(clamp01((p - 0.91) / 0.08));
      if (finaleRef.current) {
        finaleRef.current.style.opacity = handoff.toFixed(3);
      }
      canvas.style.opacity = (1 - handoff).toFixed(3);

      /* ── The flood, as a target the real value chases at a capped
         rate (see MAX_FLOOD_DELTA_PER_SEC). Rises from the drop,
         holds, then drains as the claim assembles.

         This runs BEFORE the handoff bail-out below, and that ordering
         is load-bearing: the rate limit means the flood is usually
         still catching up when the arc ends, and returning early left
         it frozen mid-drain — a grey wash sitting over the finished
         headline for the rest of the session. Whatever else the frame
         skips, the darkness always keeps converging. */
      const floodTarget =
        smoothstep(clamp01((p - FLOOD_IN) / (FLOOD_FULL - FLOOD_IN))) *
        (1 - smoothstep(clamp01((p - DRAIN_IN) / (DRAIN_OUT - DRAIN_IN))));

      const dt = lastTsRef.current
        ? Math.min(0.05, (tMs - lastTsRef.current) / 1000)
        : 0.016;
      lastTsRef.current = tMs;
      const maxStep = MAX_FLOOD_DELTA_PER_SEC * dt;
      const floodDelta = floodTarget - floodNowRef.current;
      floodNowRef.current += Math.max(-maxStep, Math.min(maxStep, floodDelta));
      const flood = floodNowRef.current;
      if (floodRef.current) {
        floodRef.current.style.opacity = flood.toFixed(3);
      }

      /* Nothing left to paint once the real headline owns the stage —
         but only after the flood above has been settled. */
      if (handoff >= 1 && flood <= 0.001) return;

      const expandRaw = clamp01((p - 0.34) / 0.24);
      const unite = clamp01((p - 0.74) / 0.19);

      /* ── The drop. Before the ink is allowed to fly apart it draws
         together: every particle leans toward one point, so the title
         reads as pooling rather than simply vanishing. Released by
         `expand`, so the pull is gone by the time the tokens leave. */
      const gather = easeInOut(
        clamp01((p - GATHER_IN) / (GATHER_OUT - GATHER_IN)),
      );

      /* Absorbed on the way in, re-emerged on the way out — see the
         VEIL note. Keyed to the FLOOD, never to scroll position: the
         flood is rate-limited, so it lags `p` by however much the
         reader is scrolling, and a veil keyed to `p` drifts out of
         step until the colour switch happens in plain sight. That
         desync is what reads as a snap to white. Against the flood
         itself the two cannot come apart at any scroll speed. */
      const midTone = 1 - Math.min(1, Math.abs(flood - 0.5) / VEIL_BAND);
      const veil = 1 - smoothstep(midTone);

      /* Light writes on ink once the ground has turned. Switched at
         the veil's floor, so it happens while nothing is on screen to
         see it. One decision per frame, not one per particle. */
      const bodyColor = flood > 0.5 ? PAPER : INK;
      const cx = w / 2;
      const cy = h * 0.45;

      /* Word-unit roaming: each token floats as ONE body on its own
         two-sine path and speed — random-feeling, never boiling the
         letterforms. Weighted per-particle by `expand`, so wander is
         zero while ink still belongs to the title and fades out
         naturally as particles commit to the claim. */
      const wanders: { x: number; y: number }[] = [];
      for (let wi = 0; wi < TOKENS.length; wi++) {
        const ph = wi * 2.399;
        const f = 0.00055 + (wi % 5) * 0.00016;
        wanders.push({
          x:
            (Math.sin(tMs * f + ph) +
              0.5 * Math.sin(tMs * f * 1.86 + ph * 2.1)) *
            15,
          y:
            (Math.cos(tMs * f * 0.9 + ph * 1.4) +
              0.5 * Math.cos(tMs * f * 1.53 + ph * 3.2)) *
            12,
        });
      }

      const TAU = Math.PI * 2;
      for (const part of particlesRef.current) {
        /* Each dot materializes on its own seeded delay — the title
           shimmers into ink rather than crossfading as one plate. */
        const appear = smoothstep(
          clamp01((dissolveRaw - (part.phase / TAU) * 0.4) / 0.6),
        );
        /* Staggered departure: the title sheds ink progressively
           instead of flying apart as one rigid mass. */
        const expand = easeInOut(
          clamp01((expandRaw - part.delay * 0.18) / 0.82),
        );
        let baseX = part.ox + (part.sx - part.ox) * expand;
        let baseY = part.oy + (part.sy - part.oy) * expand;

        /* Pool toward the drop. Weighted down by `expand` so the pull
           releases exactly as the tokens depart, and by `appear` so a
           dot that has not materialised yet cannot be dragged. */
        const pull = gather * (1 - expand) * appear * 0.62;
        if (pull > 0.001) {
          baseX += (cx - baseX) * pull;
          baseY += (cy - baseY) * pull;
        }

        const wobble = wanders[part.word]!;
        const wanderX = wobble.x * expand;
        const wanderY = wobble.y * expand;

        const t = easeInOut(
          clamp01((unite - part.delay * 0.45) / 0.55),
        );
        const swirl = Math.sin(Math.PI * t) * (1 - t) * 26;
        const x =
          baseX +
          wanderX +
          (part.bx - baseX - wanderX) * t +
          Math.sin(part.phase + t * 5.2) * swirl;
        const y =
          baseY +
          wanderY +
          (part.by - baseY - wanderY) * t +
          Math.cos(part.phase + t * 4.4) * swirl * 0.7;

        /* Floor raised from 0.55: the scattered field is where the
           words have to be READ, and that was its faintest moment. */
        ctx.globalAlpha =
          veil * appear * (part.violet ? 0.75 + 0.25 * t : 0.82 + 0.18 * t);
        /* Violet is punctuation: worn only once these particles
           commit to becoming the period. */
        /* Violet stays violet on either ground — it is punctuation,
           and the period is the one mark that never inverts. */
        ctx.fillStyle = part.violet && t > 0.55 ? VIOLET : bodyColor;
        /* Ink thickens as it pools: the drop reads as mass rather
           than as the same dots moved closer together. */
        const size = part.size * (1 + gather * (1 - expand) * 0.5);
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      rafRef.current = requestAnimationFrame(tick);
      /* Yield the whole frame during a route change: the canvas keeps
         its last painted frame, so nothing flashes. */
      if (!inViewRef.current || reduceRef.current || isNavigating()) return;
      draw(scrollYProgress.get(), performance.now());
    };

    let governed = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = !!entry?.isIntersecting;
        /* The rAF loop stops when the stage leaves the viewport, so
           anything mid-transition would freeze at its last value. The
           canvas can afford that — it is off screen and holds a stale
           frame harmlessly — but the flood is a full-viewport layer,
           and a half-drained one stays on screen over whatever comes
           next. Cleared here rather than left to the loop. */
        if (!inViewRef.current) {
          floodNowRef.current = 0;
          lastTsRef.current = 0;
          if (floodRef.current) floodRef.current.style.opacity = "0";
        }
        /* Slow, smooth wheel while the assembly is on stage — the
           section-scoped ride Rhyth asked for. Skipped for reduced
           motion (never fight an assistive scroll). */
        const wantGoverned =
          inViewRef.current && !reduceRef.current;
        if (wantGoverned && !governed) {
          /* Heavier than the rest of the site by design. The arc is
             480svh of choreography and it should be walked, not
             skimmed — and the slower wheel also keeps the flood's
             safety cap from ever becoming the binding constraint, so
             the ground never lags behind where the reader is. */
          armScrollGovernor(850);
          governed = true;
        } else if (!wantGoverned && governed) {
          disarmScrollGovernor();
          governed = false;
        }
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(stage);

    let buildQueued: number | null = null;
    const onResize = () => {
      if (buildQueued !== null) window.clearTimeout(buildQueued);
      buildQueued = window.setTimeout(() => {
        void build();
      }, 180);
    };
    window.addEventListener("resize", onResize);

    void build().then(() => {
      if (!disposed && !reduceRef.current) {
        draw(scrollYProgress.get(), performance.now());
      }
    });
    tick();

    return () => {
      disposed = true;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (buildQueued !== null) window.clearTimeout(buildQueued);
      window.removeEventListener("resize", onResize);
      still.removeEventListener("change", syncReduce);
      io.disconnect();
      if (governed) {
        disarmScrollGovernor();
        governed = false;
      }
    };
  }, [mounted, scrollYProgress]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="capabilities-heading"
      className="relative"
      style={{ height: STAGE_HEIGHT }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden">
        {/* The flood. First in the stack so the canvas paints its dots
            ON it — that is the whole inversion, no compositing tricks.
            The sticky parent is exactly one viewport and clips, so
            `inset-0` fills the screen and nothing more. Opacity-only
            and painted by the draw loop; `contain: paint` keeps it off
            the rest of the page's paint path. */}
        <div
          ref={floodRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background: INK,
            opacity: 0,
            contain: "paint",
            willChange: "opacity",
          }}
        />

        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* The solid title the section opens on. Real text, plain and
            crisp; the canvas dissolves it into dots dot-for-glyph.
            aria-hidden: the sr-only section label carries the name. */}
        <div
          ref={titleRef}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[45%] -translate-y-1/2 whitespace-nowrap text-center"
          style={{
            fontSize: "clamp(30px, 9.5vw, 165px)",
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
            opacity: 0,
          }}
        >
          {TITLE_TEXT}
        </div>

        {/* The settled composition — real, crawlable; the only thing
            a reduced-motion or pre-JS reader ever sees. */}
        <div
          ref={finaleRef}
          className="relative flex w-full flex-col items-center gap-6 px-6 text-center"
        >
          <p className="body-lg m-0 text-muted">{SUPPORT_TEXT}</p>
          {/* One line, sized to span the screen; the canvas registers
              against this element's measured box. */}
          <h2
            id="capabilities-heading"
            className="m-0 whitespace-nowrap"
            style={{
              fontSize: "clamp(30px, 9.4vw, 170px)",
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
            }}
          >
            {CLAIM_TEXT}
            <span aria-hidden className="text-primary">
              .
            </span>
          </h2>
        </div>

        {/* The twelve fields as real text for readers the canvas
            cannot reach (screen readers, crawlers): the visible
            ledger was removed by ruling, but the content the tokens
            fly must exist as more than pixels. */}
        <ul className="sr-only">
          {FIELDS.map((f) => (
            <li key={f.num}>
              {f.name}: {f.blurb}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
