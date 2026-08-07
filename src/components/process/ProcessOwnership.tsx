"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

import MaskReveal from "@/components/primitives/MaskReveal";
import { useMounted } from "@/lib/useMounted";

import { ARTIFACTS, OWNERSHIP } from "./processContent";

/* № 04 — WHAT YOU'LL OWN.
   ─────────────────────────────────────────────────────────────
   Ownership transfer made literal, per the approved Stitch mock
   "P-04 · The Trajectories (Variant A)": the stage is a table
   split by a vertical hairline — OUR SIDE left, YOUR SIDE right.
   The sprint's six documents start scattered on our side and
   cross the divider one per scroll beat, landing in a loose
   scatter on yours. Documents are paper objects: cream ground,
   1.5px ink border, sharp corners (the seal-anatomy grammar) —
   not soft white cards.

   THE TRAJECTORIES ruling (DESIGN.md §VI №04): each crossing
   leaves a 1px dotted arc trail in --color-border-mid grey
   (NEVER violet); only the document in flight carries a violet
   leading dot; landed documents wear the outlined green YOURS
   chip. Grey journey → green arrival. Tooling is one quiet mono
   line INSIDE the relevant artifact — never a section.

   Geometry law: the stage is MEASURED (ResizeObserver) and every
   actor — cards, arcs, divider, dot — shares that one pixel
   space. Cards ride the same quadratic bezier the trails draw,
   so flight and trail can never disagree. Per-frame work lives
   on MotionValues only; React state changes on resize/mode flips.

   One-DOM/two-mode contract (same as the Fork and Ten Days):
     • KINETIC (desktop, motion on): sticky stage as above; the
       tally inks in on the vacated left side after the sixth
       document lands.
     • FLOW (mobile / reduced motion / SSR): a plain fanned grid,
       every card face-up and stamped. Crawlers index all of it. */

const KINETIC_HEIGHT = "340svh";

const dealWindow = (i: number): [number, number] => [
  0.1 + i * 0.13,
  0.24 + i * 0.13,
];

function windowProgress(v: number, [a, b]: [number, number]): number {
  return Math.min(Math.max((v - a) / (b - a), 0), 1);
}

/* Fast off our side, soft landing on yours. */
const easeOut = (d: number) => 1 - (1 - d) * (1 - d);

interface Pt {
  x: number;
  y: number;
}
interface Size {
  w: number;
  h: number;
}

/* Start scatter (our side, left half) and rest scatter (your
   side, right half) — two loose columns each, organic rotation
   jitter, mirroring the approved mock's frozen mid-migration. */
const START = [
  { fx: 0.02, fy: 0.05, r: -3 },
  { fx: 0.245, fy: 0.02, r: 1.5 },
  { fx: 0.03, fy: 0.38, r: -1.5 },
  { fx: 0.26, fy: 0.4, r: 2.5 },
  { fx: 0.015, fy: 0.71, r: 2 },
  { fx: 0.235, fy: 0.73, r: -2 },
] as const;

const REST = [
  { fx: 0.535, fy: 0.04, r: -2 },
  { fx: 0.765, fy: 0.06, r: 1.5 },
  { fx: 0.545, fy: 0.37, r: 2 },
  { fx: 0.775, fy: 0.4, r: -1.5 },
  { fx: 0.54, fy: 0.7, r: 1 },
  { fx: 0.77, fy: 0.72, r: -2.5 },
] as const;

const CARD_CY = 95; /* nominal half card height for arc endpoints */

const cardW = (s: Size): number => Math.min(300, 0.215 * s.w);

interface ArcGeo {
  start: Pt; /* our-side center (flight start) */
  rest: Pt; /* your-side center (flight end) */
  ctrl: Pt; /* bezier control — the toss's apex */
  startR: number;
  restR: number;
  d: string;
}
interface StageGeo {
  arcs: ArcGeo[];
  cw: number;
}

const qPoint = (t: number, g: ArcGeo): Pt => {
  const u = 1 - t;
  return {
    x: u * u * g.start.x + 2 * u * t * g.ctrl.x + t * t * g.rest.x,
    y: u * u * g.start.y + 2 * u * t * g.ctrl.y + t * t * g.rest.y,
  };
};

function buildGeo(s: Size): StageGeo {
  const cw = cardW(s);
  const cx = cw / 2;
  /* Clamp keeps the third row inside short stages. */
  const topFor = (fy: number) => Math.min(fy * s.h, s.h - 205);
  const arcs = ARTIFACTS.map((_, i) => {
    const a = START[i];
    const b = REST[i];
    const start: Pt = { x: a.fx * s.w + cx, y: topFor(a.fy) + CARD_CY };
    const rest: Pt = { x: b.fx * s.w + cx, y: topFor(b.fy) + CARD_CY };
    const ctrl: Pt = {
      x: (start.x + rest.x) / 2,
      y: Math.max(12, Math.min(start.y, rest.y) - 0.18 * s.h),
    };
    return {
      start,
      rest,
      ctrl,
      startR: a.r,
      restR: b.r,
      d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${rest.x.toFixed(1)} ${rest.y.toFixed(1)}`,
    };
  });
  return { arcs, cw };
}

interface StageProps {
  progress: MotionValue<number>;
  kineticRef: RefObject<boolean>;
}

/* One dotted grey trail + a background-colored cover stroke that
   un-draws as the card flies, revealing the dots behind it.
   pathLength={1} normalizes dash metrics — no getTotalLength. */
function ArcTrail({
  g,
  index,
  progress,
  kineticRef,
}: StageProps & { g: ArcGeo; index: number }) {
  const cover = useTransform(progress, (v) => {
    if (!kineticRef.current) return 0;
    return -easeOut(windowProgress(v, dealWindow(index)));
  });
  return (
    <g>
      <path
        d={g.d}
        pathLength={1}
        fill="none"
        stroke="var(--color-border-mid)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="0.0001 0.014"
      />
      <motion.path
        d={g.d}
        pathLength={1}
        fill="none"
        stroke="var(--color-background, #ffffff)"
        strokeWidth="5"
        strokeDasharray="1 1"
        style={{ strokeDashoffset: cover }}
      />
    </g>
  );
}

/* The single violet dot leading the in-flight document. */
function FlightDot({
  arcs,
  progress,
  kineticRef,
}: StageProps & { arcs: ArcGeo[] }) {
  const sample = (v: number): { p: Pt; on: boolean } => {
    if (kineticRef.current) {
      for (let i = 0; i < arcs.length; i++) {
        const d = windowProgress(v, dealWindow(i));
        if (d > 0 && d < 1) {
          /* Lead the card by a clear margin so the dot reads as
             the trajectory's head, not hidden under the paper. */
          return {
            p: qPoint(Math.min(1, easeOut(d) + 0.12), arcs[i]),
            on: true,
          };
        }
      }
    }
    return { p: { x: -20, y: -20 }, on: false };
  };
  const cx = useTransform(progress, (v) => sample(v).p.x);
  const cy = useTransform(progress, (v) => sample(v).p.y);
  const opacity = useTransform(progress, (v) => (sample(v).on ? 1 : 0));
  return (
    <motion.circle
      r={4}
      fill="var(--color-primary)"
      style={{ cx, cy, opacity }}
    />
  );
}

/* The vertical table divider + trails + dot, one px-space SVG. */
function TableDivider({
  geo,
  size,
  progress,
  kineticRef,
}: StageProps & { geo: StageGeo; size: Size }) {
  /* The divider fades once the documents have crossed it. */
  const lineOpacity = useTransform(progress, (v) =>
    kineticRef.current ? 1 - windowProgress(v, [0.78, 0.95]) * 0.5 : 0.5,
  );
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${size.w} ${size.h}`}
      aria-hidden
    >
      <motion.line
        x1={size.w / 2}
        y1={0}
        x2={size.w / 2}
        y2={size.h}
        stroke="var(--color-foreground)"
        strokeOpacity="0.35"
        strokeWidth="1"
        style={{ opacity: lineOpacity }}
      />
      {geo.arcs.map((g, i) => (
        <ArcTrail
          key={i}
          g={g}
          index={i}
          progress={progress}
          kineticRef={kineticRef}
        />
      ))}
      <FlightDot arcs={geo.arcs} progress={progress} kineticRef={kineticRef} />
    </svg>
  );
}

function Tally({
  progress,
  kineticRef,
  style,
}: StageProps & { style: CSSProperties }) {
  /* Inks in on the vacated left side after the sixth lands. */
  const opacity = useTransform(progress, (v) =>
    kineticRef.current ? Math.min(1, Math.max(0, (v - 0.9) / 0.08)) : 1,
  );
  const clipPath = useTransform(progress, (v) => {
    if (!kineticRef.current) return "inset(0 0% 0 0)";
    const p = Math.min(1, Math.max(0, (v - 0.9) / 0.08));
    return `inset(0 ${((1 - p) * 100).toFixed(1)}% 0 0)`;
  });
  return (
    <motion.div
      className="absolute w-max text-[12px] font-semibold uppercase tracking-[0.14em] text-accent-green-deep"
      style={{
        fontFamily:
          "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
        opacity,
        clipPath,
        ...style,
      }}
    >
      6 / 6 ASSETS — YOURS
    </motion.div>
  );
}

function ArtifactCard({
  progress,
  kineticRef,
  index,
  kinetic,
  geo,
}: StageProps & { index: number; kinetic: boolean; geo: StageGeo | null }) {
  const a = ARTIFACTS[index];
  const win = dealWindow(index);
  const g = geo?.arcs[index];
  const half = geo ? geo.cw / 2 : 150;

  const transform = useTransform(progress, (v) => {
    if (!kineticRef.current || !g) return "none";
    const e = easeOut(windowProgress(v, win));
    const p = qPoint(e, g);
    const r = g.startR + (g.restR - g.startR) * e;
    /* The paper lifts slightly at the toss's apex. */
    const lift = 1 + 0.05 * Math.sin(Math.PI * e);
    return `translate3d(${(p.x - half).toFixed(2)}px, ${(p.y - CARD_CY).toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg) scale(${lift.toFixed(3)})`;
  });

  /* The document in motion (and once landed) rides above the
     ones still waiting on our side. */
  const zIndex = useTransform(progress, (v) => {
    if (!kineticRef.current) return 1;
    return v > win[0] ? 40 + index : 10 + index;
  });

  const stamped = useTransform(progress, (v) =>
    !kineticRef.current || windowProgress(v, win) > 0.85 ? 1 : 0,
  );

  return (
    <motion.li
      className={kinetic ? "absolute left-0 top-0" : "w-full"}
      style={
        kinetic
          ? { transform, zIndex, width: geo ? geo.cw : 300 }
          : { rotate: `${REST[index].r * 0.5}deg` }
      }
    >
      {/* Paper object per the mock: cream ground, ink border,
          sharp corners — the seal-anatomy grammar, not a card. */}
      <div className="rounded-[4px] border-[1.5px] border-foreground/70 bg-[#fdfaf4] p-5 shadow-[3px_4px_0_rgba(14,10,30,0.05)]">
        <div className="flex items-center justify-between">
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.22em] text-primary"
            style={{
              fontFamily:
                "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
            }}
          >
            {a.kind}
          </span>
          <motion.span
            className="rounded-[3px] border border-accent-green-deep/70 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-accent-green-deep"
            style={{ opacity: stamped }}
          >
            Yours
          </motion.span>
        </div>
        <h3 className="mt-3 text-[16px] font-medium leading-snug text-foreground">
          {a.title}
        </h3>
        <ul role="list" className="mt-3 space-y-1.5">
          {a.lines.map((line) => (
            <li key={line} className="body-sm">
              {line}
            </li>
          ))}
        </ul>
        {a.toolLine && (
          <p
            className="mt-4 border-t border-border pt-3 text-[10.5px] uppercase tracking-[0.14em] text-tertiary"
            style={{
              fontFamily:
                "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
            }}
          >
            {a.toolLine}
          </p>
        )}
      </div>
    </motion.li>
  );
}

export default function ProcessOwnership() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const [kinetic, setKinetic] = useState(false);
  /* Written in the media-query effect below, never during render. */
  const kineticRef = useRef(false);
  const [size, setSize] = useState<Size | null>(null);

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

  /* Measure the stage once (and on resize) — the shared px space. */
  useEffect(() => {
    if (!kinetic) return;
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((prev) =>
        prev && Math.abs(prev.w - r.width) < 1 && Math.abs(prev.h - r.height) < 1
          ? prev
          : { w: r.width, h: r.height },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [kinetic]);

  const geo = useMemo(() => (size ? buildGeo(size) : null), [size]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      ref={sectionRef}
      id="process-ownership"
      aria-labelledby="process-ownership-heading"
      className="relative bg-background"
      style={{ height: kinetic ? KINETIC_HEIGHT : "auto" }}
    >
      <div
        className={
          kinetic ? "sticky top-0 flex h-[100svh] flex-col overflow-hidden" : ""
        }
      >
        <div className="site-shell pt-20 sm:pt-24 lg:pt-16">
          <p className="editorial-label text-foreground-mid">
            <span className="tabular-nums">№ 04</span>
            <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
            <span>{OWNERSHIP.eyebrow}</span>
          </p>
          <h2
            id="process-ownership-heading"
            className="display-md mt-6 max-w-[22ch] text-balance"
          >
            <MaskReveal
              text={OWNERSHIP.headlineBefore}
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
              {OWNERSHIP.accent}
            </span>
          </h2>
          <p className="body-lg mt-5 max-w-[52ch]">{OWNERSHIP.sub}</p>
        </div>

        {/* ── The table ──────────────────────────────────────── */}
        <div
          ref={stageRef}
          className="site-shell relative mt-8 min-h-0 flex-1 pb-20 lg:pb-8"
        >
          {kinetic && size && geo && (
            <TableDivider
              geo={geo}
              size={size}
              progress={scrollYProgress}
              kineticRef={kineticRef}
            />
          )}

          {/* Side markers + tally — kinetic stage furniture. */}
          {kinetic && size && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-[60]"
            >
              <span className="absolute left-0 top-1 text-[10px] uppercase tracking-[0.24em] text-muted">
                Our side
              </span>
              <span className="absolute right-0 top-1 text-[10px] uppercase tracking-[0.24em] text-muted">
                Your side
              </span>
              <Tally
                progress={scrollYProgress}
                kineticRef={kineticRef}
                style={{ left: 0.1 * size.w, top: 0.46 * size.h }}
              />
            </div>
          )}

          <ul
            role="list"
            className={
              kinetic
                ? "relative h-full"
                : "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
            }
          >
            {ARTIFACTS.map((a, i) => (
              <ArtifactCard
                key={a.kind}
                progress={scrollYProgress}
                kineticRef={kineticRef}
                index={i}
                kinetic={kinetic}
                geo={geo}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
