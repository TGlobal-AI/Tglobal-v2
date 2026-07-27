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

import { FORK } from "./processContent";

/* № 02 — THE FORK.
   ─────────────────────────────────────────────────────────────
   The contrast section, made kinetic. One brief enters, then the
   screen splits into two parallel timelines scrolling at different
   speeds — the metaphor IS the mechanic. Left lane (typical
   agency): grey, slow, each moment struck through as it passes.
   Right lane (TGlobal): ink-set, fast, hits LIVE while the left
   lane is still in meetings.

   Two presentations, one DOM (the struck-ledger graft):
     • KINETIC (desktop, motion on) — sticky stage, lanes translate
       at differential rates, strikes/ink-setting scrubbed to
       scroll. Deterministic: same offset → same frame.
     • LEDGER (mobile, reduced motion, no-JS/SSR) — the same two
       columns in normal flow, every strike drawn, LIVE set. This
       is also what crawlers index.
   The swap is gated behind useMounted() so SSR and first client
   paint are identical (house hydration rule). Transforms live on
   string MotionValues from first render — no number↔MV swaps. */

const KINETIC_HEIGHT = "240svh";

/* Scroll windows (fractions of section progress). The right lane
   resolves early and often; the left lane trails and never quite
   finishes — that lag is the argument. */
const rightWindow = (i: number): [number, number] => [
  0.16 + i * 0.1,
  0.26 + i * 0.1,
];
const leftWindow = (i: number): [number, number] => [
  0.3 + i * 0.115,
  0.44 + i * 0.115,
];
const LIVE_WINDOW: [number, number] = [0.84, 0.93];

/* Maps a progress window to 0→1, clamped. */
function windowProgress(v: number, [a, b]: [number, number]): number {
  return Math.min(Math.max((v - a) / (b - a), 0), 1);
}

/* Entry window for the split-line seam: the brief line enters
   whole, visibly splits into the two lanes, then hands off. */
const SEAM_WINDOW: [number, number] = [0, 0.14];

interface RowProps {
  progress: MotionValue<number>;
  kineticRef: RefObject<boolean>;
  index: number;
  label: string;
  text: string;
  side: "agency" | "tglobal";
}

/* One lane moment. Own component so each row owns its hooks. */
function ForkRow({ progress, kineticRef, index, label, text, side }: RowProps) {
  const window_ = side === "agency" ? leftWindow(index) : rightWindow(index);

  /* Strike (agency) / underline (tglobal) draw. Falls back to the
     fully-drawn state whenever the kinetic stage is off. */
  const draw = useTransform(progress, (v) =>
    kineticRef.current ? windowProgress(v, window_) : 1,
  );
  const scaleX = useTransform(draw, (d) => `scaleX(${d})`);
  /* TGlobal rows set from soft to ink as they resolve; agency rows
     dim once struck — but only mid-scroll in kinetic mode. Every
     RESTING state (flow mode, kinetic top) stays WCAG-AA legible:
     in the flowing ledger the strike-through alone carries the
     de-emphasis, at full contrast. Labels never dim. */
  const opacity = useTransform(draw, (d) => {
    if (side === "tglobal") return 0.78 + 0.22 * d;
    return kineticRef.current ? 1 - 0.4 * d : 1;
  });

  return (
    <li className="relative py-4 sm:py-5">
      <p
        className="text-[10px] font-medium uppercase tracking-[0.2em] text-tertiary"
        style={{
          fontFamily:
            "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
        }}
      >
        {label}
      </p>
      <motion.p
        style={{ opacity }}
        className={`relative mt-1.5 inline-block text-[15px] leading-[1.5] sm:text-base ${
          side === "agency" ? "text-muted" : "font-medium text-foreground"
        }`}
      >
        {text}
        {/* Draw line: a strike through the agency moment, an
            accent rule under the TGlobal one. Decorative. */}
        <motion.span
          aria-hidden
          className={`absolute left-0 origin-left ${
            side === "agency"
              ? "top-1/2 h-px w-full bg-foreground-mid"
              : "-bottom-1 h-[2px] w-full bg-primary/70"
          }`}
          style={{ transform: scaleX }}
        />
      </motion.p>
    </li>
  );
}

export default function ProcessFork() {
  const sectionRef = useRef<HTMLElement>(null);
  const mounted = useMounted();
  const [kinetic, setKinetic] = useState(false);
  /* Read inside MotionValue callbacks without re-subscribing.
     Written in the media-query effect below, never during render. */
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

  /* Differential lane speeds — the right lane traverses ~3× the
     distance of the left over the same scroll. Percentages of the
     lane's own height; string MVs from first render. */
  const leftY = useTransform(scrollYProgress, (v) =>
    kineticRef.current ? `${(-6 * Math.min(v / 0.9, 1)).toFixed(3)}%` : "0%",
  );
  const rightY = useTransform(scrollYProgress, (v) =>
    kineticRef.current ? `${(-19 * Math.min(v / 0.9, 1)).toFixed(3)}%` : "0%",
  );

  /* Left lane sinks into fog near the end; LIVE pops on the right. */
  const fogOpacity = useTransform(scrollYProgress, (v) =>
    kineticRef.current ? windowProgress(v, [0.62, 0.9]) * 0.8 : 0.35,
  );
  const liveScale = useTransform(scrollYProgress, (v) =>
    kineticRef.current
      ? `scale(${0.7 + 0.3 * windowProgress(v, LIVE_WINDOW)})`
      : "scale(1)",
  );
  const liveOpacity = useTransform(scrollYProgress, (v) =>
    kineticRef.current ? windowProgress(v, LIVE_WINDOW) : 1,
  );

  /* Seam №01→№02: split line choreography. The two copies are
     statically half-clipped (valid inset() shapes) so together
     they read as ONE line; the split is pure translation.
     Timeline within the window: fade in → halves part → hand off. */
  const seamProgress = useTransform(scrollYProgress, (v) =>
    windowProgress(v, SEAM_WINDOW),
  );
  const splitOf = (p: number) => {
    const s = Math.max(0, (p - 0.3) / 0.7);
    return 1 - (1 - s) * (1 - s);
  };
  const seamOpacity = useTransform(seamProgress, (p) => {
    if (!kineticRef.current) return 0;
    const fadeIn = Math.min(1, p / 0.22);
    const handOff = Math.max(0, (p - 0.82) / 0.18);
    return fadeIn * (1 - handOff);
  });
  /* The futures materialize only after the brief has split: through
     the seam window the lanes hold a ghost presence, then set to full
     ink as the seam hands off. Without this the seam line sat at full
     ink over already-readable rows, a straight collision (Rhyth,
     2026-07-27). Flow/reduced-motion mode stays at 1 always. */
  const lanesOpacity = useTransform(scrollYProgress, (v) =>
    kineticRef.current ? 0.12 + 0.88 * windowProgress(v, [0.09, 0.17]) : 1,
  );
  const leftTranslate = useTransform(
    seamProgress,
    (p) => `translateX(${(-56 * splitOf(p)).toFixed(1)}px)`,
  );
  const rightTranslate = useTransform(
    seamProgress,
    (p) => `translateX(${(56 * splitOf(p)).toFixed(1)}px)`,
  );

  return (
    <section
      ref={sectionRef}
      id="process-fork"
      aria-labelledby="process-fork-heading"
      className="relative bg-background"
      style={{ height: kinetic ? KINETIC_HEIGHT : "auto" }}
    >
      <div
        className={
          kinetic
            ? "sticky top-0 flex h-[100svh] flex-col overflow-hidden"
            : ""
        }
      >
        <div className="site-shell pt-20 sm:pt-24 lg:pt-16">
          <p className="editorial-label text-foreground-mid">
            <span className="tabular-nums">№ 02</span>
            <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
            <span>{FORK.eyebrow}</span>
          </p>
          <h2
            id="process-fork-heading"
            className="display-md mt-6 max-w-[26ch] text-balance"
          >
            <MaskReveal
              text={FORK.headlineBefore}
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
              {FORK.accent}
            </span>
          </h2>
        </div>

        {/* ── Seam №01→№02: split line ──────────────────────── */}
        {kinetic && (
          <div className="site-shell pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2">
            <motion.div
              className="relative mx-auto w-max max-w-full"
              style={{ opacity: seamOpacity }}
            >
              {/* Sizing ghost — keeps the wrapper's height so the
                  absolute halves have a box to fill. */}
              <p
                aria-hidden
                className="invisible text-[clamp(24px,3.2vw,44px)] font-medium leading-[1.15]"
              >
                One brief. Two futures.
              </p>

              {/* Left half: parts leftward as the lanes take over. */}
              <motion.div
                className="absolute inset-0"
                style={{
                  clipPath: "inset(-4% 50% -4% 0)",
                  transform: leftTranslate,
                }}
              >
                <p className="text-center text-[clamp(24px,3.2vw,44px)] font-medium leading-[1.15] text-foreground">
                  One brief. Two futures.
                </p>
              </motion.div>

              {/* Right half: parts rightward. */}
              <motion.div
                className="absolute inset-0"
                style={{
                  clipPath: "inset(-4% 0 -4% 50%)",
                  transform: rightTranslate,
                }}
              >
                <p className="text-center text-[clamp(24px,3.2vw,44px)] font-medium leading-[1.15] text-foreground">
                  One brief. Two futures.
                </p>
              </motion.div>
            </motion.div>
          </div>
        )}

        {/* ── The two lanes ──────────────────────────────────── */}
        <motion.div
          style={{ opacity: lanesOpacity }}
          className={`site-shell mt-10 grid grid-cols-1 gap-x-12 gap-y-14 sm:grid-cols-2 lg:mt-12 ${
            kinetic ? "min-h-0 flex-1 pb-0" : "pb-20 sm:pb-24"
          }`}
        >
          {/* Left — typical agency, drifting out of focus.
              Headers are fixed column captions; only the rows ride
              the differential translation, clipped inside their own
              viewport with a soft paper edge (no mid-glyph cuts). */}
          <div className={kinetic ? "flex min-h-0 flex-col" : "relative"}>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-tertiary">
              {FORK.laneLeft}
            </p>
            <div
              className={
                kinetic
                  ? "relative mt-3 min-h-0 flex-1 overflow-hidden"
                  : "mt-3"
              }
            >
              {kinetic && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-white to-transparent"
                />
              )}
              <motion.div style={{ y: leftY }}>
                <ul role="list" className="divide-y divide-border">
                  {FORK.rows.map((row, i) => (
                    <ForkRow
                      key={row.label}
                      progress={scrollYProgress}
                      kineticRef={kineticRef}
                      index={i}
                      label={row.label}
                      text={row.agency}
                      side="agency"
                    />
                  ))}
                </ul>
                <p className="mt-6 text-[13px] italic text-tertiary">
                  {FORK.laneLeftExit}
                </p>
              </motion.div>
              {/* Fog — a paper-tone gradient, not a blur (Firefox rule). */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
                style={{
                  opacity: fogOpacity,
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.9) 65%, #ffffff 100%)",
                }}
              />
            </div>
          </div>

          {/* Right — TGlobal, setting in ink. */}
          <div className={kinetic ? "flex min-h-0 flex-col" : "relative"}>
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary">
              {FORK.laneRight}
            </p>
            <div
              className={
                kinetic
                  ? "relative mt-3 min-h-0 flex-1 overflow-hidden"
                  : "mt-3"
              }
            >
              {kinetic && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-white to-transparent"
                />
              )}
              <motion.div style={{ y: rightY }}>
                <ul role="list" className="divide-y divide-border">
                  {FORK.rows.map((row, i) => (
                    <ForkRow
                      key={row.label}
                      progress={scrollYProgress}
                      kineticRef={kineticRef}
                      index={i}
                      label={row.label}
                      text={row.tglobal}
                      side="tglobal"
                    />
                  ))}
                </ul>
                <motion.p
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-green-deep px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white"
                  style={{ transform: liveScale, opacity: liveOpacity }}
                >
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full bg-white"
                  />
                  {FORK.laneRightExit}
                </motion.p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
