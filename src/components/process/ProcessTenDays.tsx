"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

import MaskReveal from "@/components/primitives/MaskReveal";
import { useMounted } from "@/lib/useMounted";

import { CHAPTERS, DAY_BAND, DAYS, TEN_DAYS } from "./processContent";
import CutawayBuilding from "./CutawayBuilding";
import DayElevationGlyph from "./DayElevationGlyph";

/* № 03 — TEN DAYS, ONE SCROLL. The centerpiece.
   ─────────────────────────────────────────────────────────────
   A pinned stage where each scroll beat is one sprint day: a huge
   day numeral ticks 01 → 10, the day's focus line swaps beneath
   it, and a structure assembles on the right — every day adds a
   physical layer, so by FRI W2 the reader has watched the product
   get BUILT. The five steps (Scope it → Own it) ride along as
   chapter markers instead of a separate card list. Friday beats
   stamp "DEMO · RECORDED"; day 10 goes LIVE.

   Presentation follows the Fork's contract — one DOM, two modes:
     • KINETIC (desktop, motion on): sticky stage, all ten day
       panes stacked and opacity-scrubbed, structure rising layer
       by layer. Pure sticky + scroll progress (house rule: pins
       via sticky, not transform pins).
     • FLOW (mobile / reduced motion / SSR): the ten days as a
       vertical rail — everything visible, spine fully drawn.
   Crawlers always index the full ten-day text. */

const KINETIC_HEIGHT = "440svh"; /* Pacing law: pin ≤40% of page scroll. */

/* Progress band reserved for the day beats (the head and tail
   leave room for the headline to breathe in and the LIVE beat to
   hold). Shared with ProcessHUD via processContent. */
const FIRST = DAY_BAND.first;
const LAST = DAY_BAND.last;
const SPAN = (LAST - FIRST) / DAYS.length;

const dayWindow = (i: number): [number, number] => [
  FIRST + i * SPAN,
  FIRST + (i + 1) * SPAN,
];

function windowProgress(v: number, [a, b]: [number, number]): number {
  return Math.min(Math.max((v - a) / (b - a), 0), 1);
}

interface StageProps {
  progress: MotionValue<number>;
  kineticRef: RefObject<boolean>;
}

/* One day pane — numeral, code, focus line. In kinetic mode the
   panes sit stacked on the same spot and cross-fade; in flow mode
   they stack vertically, all visible. */
function DayPane({
  progress,
  kineticRef,
  index,
  kinetic,
}: StageProps & { index: number; kinetic: boolean }) {
  const day = DAYS[index];
  const [a, b] = dayWindow(index);

  const opacity = useTransform(progress, (v) => {
    if (!kineticRef.current) return 1;
    /* Snappy 12% crossfades so a day is legible for ~3/4 of its
       beat — except the final day, which holds through the tail. */
    const inP = windowProgress(v, [a, a + SPAN * 0.12]);
    const outP =
      index === DAYS.length - 1 ? 0 : windowProgress(v, [b - SPAN * 0.12, b]);
    return inP * (1 - outP);
  });
  const y = useTransform(progress, (v) => {
    if (!kineticRef.current) return "0px";
    const inP = windowProgress(v, [a, a + SPAN * 0.15]);
    return `${((1 - inP) * 24).toFixed(2)}px`;
  });

  return (
    <motion.article
      aria-label={`Day ${day.num}: ${day.code}`}
      className={
        kinetic
          ? "absolute inset-0 flex flex-col justify-center"
          : "border-b border-border py-8 first:pt-0 last:border-b-0 flex items-start gap-6 lg:gap-8"
      }
      style={{ opacity, y }}
    >
      <div className="flex-1">
        <p
          className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary"
          style={{
            fontFamily:
              "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
          }}
        >
          {day.code}
          {day.friday && (
            <span className="ml-3 rounded-sm border border-accent-warm/60 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-accent-warm">
              DEMO · RECORDED
            </span>
          )}
        </p>
        <p
          aria-hidden
          className="mt-2 text-[clamp(72px,10vw,150px)] font-medium leading-[0.95] tracking-[-0.05em] text-foreground tabular-nums"
        >
          {day.num}
        </p>
        <p className="body-lg mt-4 max-w-[36ch] font-medium text-foreground">
          {day.focus}
        </p>
        <p className="body-sm mt-2 text-tertiary">↳ {day.layer}</p>
      </div>

      {/* Mobile elevation glyph: visible in flow mode only. */}
      {!kinetic && (
        <div className="hidden shrink-0 lg:hidden">
          <DayElevationGlyph dayIndex={index} />
        </div>
      )}
    </motion.article>
  );
}


/* Chapter chip — one of the five steps riding along the beats. */
function ChapterChip({
  progress,
  kineticRef,
  index,
}: StageProps & { index: number }) {
  const ch = CHAPTERS[index];
  const [a] = dayWindow(ch.dayFrom);
  const [, b] = dayWindow(ch.dayTo);
  const active = useTransform(progress, (v) => {
    if (!kineticRef.current) return 1;
    return v >= a && v < b + 0.001 ? 1 : 0.38;
  });

  return (
    <motion.li
      className="flex items-center gap-2 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.16em] text-foreground"
      style={{ opacity: active }}
    >
      <span aria-hidden className="h-1 w-1 rounded-full bg-primary" />
      {ch.label}
    </motion.li>
  );
}

export default function ProcessTenDays() {
  const sectionRef = useRef<HTMLElement>(null);
  const mounted = useMounted();
  const [kinetic, setKinetic] = useState(false);
  /* Written in the media-query effect below, never during render. */
  const kineticRef = useRef(false);

  useEffect(() => {
    if (!mounted) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const k = wide.matches && !still.matches;
      kineticRef.current = k;
      setKinetic(k);
    };
    update();
    wide.addEventListener("change", update);
    still.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      still.removeEventListener("change", update);
    };
  }, [mounted]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  /* Derive activeDay from scroll progress — the same source the HUD
     and panes use, so all three always agree. */
  const activeDay = useTransform(scrollYProgress, (v) => {
    if (!kineticRef.current) return DAYS.length - 1;
    const normalized = windowProgress(v, [FIRST, LAST]);
    return Math.min(Math.floor(normalized * DAYS.length), DAYS.length - 1);
  });

  /* The spine — a rule that draws down the left edge of the stage
     as the sprint advances (the scroll-drawn stroke motif). */
  const spineScale = useTransform(scrollYProgress, (v) =>
    kineticRef.current
      ? `scaleY(${windowProgress(v, [FIRST, LAST]).toFixed(4)})`
      : "scaleY(1)",
  );

  return (
    <section
      ref={sectionRef}
      id="process-days"
      aria-labelledby="process-days-heading"
      className="relative"
      style={{
        height: kinetic ? KINETIC_HEIGHT : "auto",
        background:
          "linear-gradient(180deg, #ffffff 0%, #faf7ff 30%, #f4eef9 100%)",
      }}
    >
      <div
        className={
          kinetic ? "sticky top-0 flex h-[100svh] flex-col overflow-hidden" : ""
        }
      >
        <div className="site-shell pt-20 sm:pt-24 lg:pt-14">
          <p className="editorial-label text-foreground-mid">
            <span className="tabular-nums">№ 03</span>
            <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
            <span>{TEN_DAYS.eyebrow}</span>
          </p>
          <h2
            id="process-days-heading"
            className="display-md mt-6 max-w-[24ch] text-balance"
          >
            <MaskReveal
              text={TEN_DAYS.headlineBefore}
              as="span"
              className="inline"
              stagger={0.04}
              duration={0.8}
            />{" "}
            <span
              className="italic text-primary"
              style={{
                fontFamily: "var(--font-instrument-serif), Georgia, serif",
              }}
            >
              {TEN_DAYS.accent}
            </span>
          </h2>

          {/* Chapter markers — the five steps as wayfinding. */}
          <ul
            role="list"
            aria-label="Sprint chapters"
            className="mt-7 flex flex-wrap gap-x-7 gap-y-2"
          >
            {CHAPTERS.map((ch, i) => (
              <ChapterChip
                key={ch.label}
                progress={scrollYProgress}
                kineticRef={kineticRef}
                index={i}
              />
            ))}
          </ul>
        </div>

        {/* ── The stage: days left, structure right ──────────── */}
        <div className="site-shell relative mt-6 grid min-h-0 flex-1 grid-cols-1 gap-x-16 pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pb-10">
          {/* Spine */}
          <span
            aria-hidden
            className="pointer-events-none absolute -left-5 top-2 bottom-16 hidden w-px bg-border lg:block"
          />
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -left-5 top-2 bottom-16 hidden w-px origin-top bg-primary lg:block"
            style={{ transform: spineScale }}
          />

          {/* Day panes */}
          <div className={kinetic ? "relative" : ""}>
            {DAYS.map((d, i) => (
              <DayPane
                key={d.code}
                progress={scrollYProgress}
                kineticRef={kineticRef}
                index={i}
                kinetic={kinetic}
              />
            ))}
          </div>

          {/* The cutaway — the line-drawn building rising with each day.
              Desktop kinetic only; replaced in flow mode by per-day glyphs. */}
          <div
            className={
              kinetic
                ? "relative mb-6 hidden min-h-[560px] lg:block"
                : "hidden"
            }
          >
            <div id="process-days-cutaway" aria-describedby="process-days-narration" className="absolute inset-x-0 bottom-0 top-0">
              <CutawayBuilding
                progress={scrollYProgress}
                activeDay={activeDay}
                kineticRef={kineticRef}
                dayWindow={dayWindow}
              />
              {/* Ground line the structure rises from. */}
              <span className="absolute -bottom-2 left-0 right-0 h-px bg-foreground/20" />
            </div>
          </div>

          {/* A11y narration: visually hidden, describes built layers for SR. */}
          <p id="process-days-narration" className="sr-only">
            A ten-storey building rises as you scroll through the sprint days.
            Floors completed by day: 1, foundation poured. 2, pipes
            connected. 3, frame raised. 4, walls set. 5, first light on. 6,
            wiring hardened. 7, inspection passed. 8, manuals shelved. 9,
            keys cut. 10, doors open.
          </p>
        </div>
      </div>
    </section>
  );
}
