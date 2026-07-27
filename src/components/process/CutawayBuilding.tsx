"use client";

import { useEffect, useState } from "react";
import { motion, type MotionValue, useTransform } from "framer-motion";

import { DAYS } from "./processContent";

/* ─────────────────────────────────────────────────────────────
   CutawayBuilding — №03's stage per the DESIGN.md §VI RULING:
   a sliced-open ten-storey section. Built floors in solid ink,
   the ACTIVE day's room glowing from inside (#c5baff → #efe6ff,
   the page's one gradient), ghost storeys dashed above, labels
   on drafting-style leader lines to a fixed right column.

   Perf law: activeDay is consumed via .on("change") with an
   integer-diff guard — state changes ten times per journey, not
   per frame. Draw-in runs on pathLength MotionValues; no GSAP
   needed here (the parent pin owns scroll; we derive from its
   progress MV).
   ───────────────────────────────────────────────────────────── */

interface CutawayBuildingProps {
  progress: MotionValue<number>;
  activeDay: MotionValue<number>;
  kineticRef: React.RefObject<boolean>;
  dayWindow: (i: number) => [number, number];
}

/* ── Geometry (viewBox units) ─────────────────────────────────
   Contiguous section, not an exploded stack: floors share slabs
   like a real cutaway. Content fits 0..620 × 0..560 exactly.  */
const VB_W = 620;
const VB_H = 560;
const BX = 60; /* building left */
const BW = 300; /* building width */
const FLOOR_H = 42;
const SLAB_H = 5; /* slab thickness between floors */
const N = 10;
const ROOF_Y = 36;
const GROUND_Y = ROOF_Y + N * (FLOOR_H + SLAB_H); /* 506 */
const LABEL_X = 600; /* right-aligned label column */

const floorTopY = (i: number) => GROUND_Y - (i + 1) * (FLOOR_H + SLAB_H) + SLAB_H;

/* Deterministic interior garnish per built floor (no randomness —
   SSR/hydration law): a small window square, side alternating.  */
const windowFor = (i: number) => ({
  x: i % 2 === 0 ? BX + 26 : BX + BW - 44,
  w: 18,
  h: 14,
});

function FloorDraw({
  i,
  progress,
  dayWindow,
  children,
}: {
  i: number;
  progress: MotionValue<number>;
  dayWindow: (i: number) => [number, number];
  children: React.ReactNode;
}) {
  /* Draw-in: strokes trace across the first 60% of the day's
     window (§4.5.2), labels handled by the parent group fade. */
  const [a, b] = dayWindow(i);
  const pathLength = useTransform(progress, [a, a + (b - a) * 0.6], [0, 1], {
    clamp: true,
  });
  const opacity = useTransform(progress, [a, a + (b - a) * 0.15], [0, 1], {
    clamp: true,
  });
  return (
    <motion.g style={{ opacity }}>
      {/* pathLength is applied by child motion.paths via context-free
          prop drilling: children are plain paths; we scale their
          dash draw with a group-level CSS var is not possible in SVG,
          so the two principal strokes receive the MV directly. */}
      {children}
      <motion.path
        d={`M ${BX} ${floorTopY(i) + FLOOR_H} L ${BX} ${floorTopY(i)} L ${BX + BW} ${floorTopY(i)} L ${BX + BW} ${floorTopY(i) + FLOOR_H}`}
        stroke="currentColor"
        strokeWidth={1.5}
        fill="none"
        vectorEffect="non-scaling-stroke"
        style={{ pathLength }}
      />
    </motion.g>
  );
}

export default function CutawayBuilding({
  progress,
  activeDay,
  kineticRef,
  dayWindow,
}: CutawayBuildingProps) {
  const [day, setDay] = useState(0);

  /* Integer-guarded subscription — never per-frame setState. */
  useEffect(() => {
    let last = -1;
    let raf = 0;
    /* activeDay is a useTransform derived from the parent's scroll
       progress, so framer can recompute it — and notify us — DURING
       ProcessTenDays' own render. Calling setDay straight from the
       notification is then a setState-while-rendering-another-component
       error ("Cannot update CutawayBuilding while rendering
       ProcessTenDays"). Deferring one frame moves the commit out of that
       render pass. The integer guard runs eagerly, so at most one frame
       is ever queued and a day change still lands within ~16ms. */
    const sync = (v: number) => {
      const d = Math.max(0, Math.min(N - 1, Math.floor(v)));
      if (d === last) return;
      last = d;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setDay(d));
    };
    const unsub = activeDay.on("change", sync);
    /* Catch a page that mounts already scrolled (restored position). */
    sync(activeDay.get());
    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, [activeDay]);

  /* Seam №03→№04: the floor-10 door swings in the final 5% of
     day 10's window (transform-only, MV-driven). */
  const doorRotate = useTransform(progress, (v) => {
    if (!kineticRef.current) return 0;
    const [, b] = dayWindow(N - 1);
    const p = Math.min(Math.max((v - (b - 0.05)) / 0.05, 0), 1);
    return -55 * p;
  });

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      style={{ color: "var(--color-foreground)" }}
    >
      <defs>
        {/* The one gradient: the active room's interior light. */}
        <radialGradient id="room-glow" cx="50%" cy="45%" r="75%">
          <stop offset="0%" stopColor="#c5baff" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#e7dffd" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#efe6ff" stopOpacity="0" />
        </radialGradient>
        {/* Dawn tint, soft-edged (top-right of the sheet). */}
        <linearGradient id="dawn" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5ddd4" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#f5ddd4" stopOpacity="0" />
        </linearGradient>
        {/* Foundation hatching. */}
        <pattern
          id="hatch"
          width="7"
          height="7"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="0.7" opacity="0.35" />
        </pattern>
      </defs>

      {/* Dawn wash, inside the drawing bounds. */}
      <rect x={VB_W - 260} y="0" width="260" height="190" fill="url(#dawn)" />

      {/* Ground line + hatched foundation slab. */}
      <line x1={BX - 34} y1={GROUND_Y} x2={BX + BW + 34} y2={GROUND_Y} stroke="currentColor" strokeWidth="1.5" opacity="0.8" />
      <rect x={BX - 8} y={GROUND_Y} width={BW + 16} height="16" fill="url(#hatch)" stroke="currentColor" strokeWidth="1" opacity="0.8" />

      {/* Floors, bottom-up. */}
      {DAYS.map((d, i) => {
        const isBuilt = i < day;
        const isActive = i === day;
        const isGhost = i > day;
        const y = floorTopY(i);
        const win = windowFor(i);

        const walls = (
          <>
            {/* Slab under this floor (violet on the active floor —
                its one #4b28ff key stroke). */}
            <line
              x1={BX - 6}
              y1={y + FLOOR_H}
              x2={BX + BW + 6}
              y2={y + FLOOR_H}
              stroke={isActive ? "#4b28ff" : "currentColor"}
              strokeWidth={isActive ? 2 : SLAB_H * 0.5}
              opacity={isActive ? 1 : 0.9}
            />
            {/* Interior garnish: window square on built floors. */}
            {isBuilt && (
              <rect x={win.x} y={y + 12} width={win.w} height={win.h} stroke="currentColor" strokeWidth="0.8" fill="none" opacity="0.45" />
            )}
          </>
        );

        if (isGhost) {
          return (
            <g key={i} opacity="0.3">
              <path
                d={`M ${BX} ${y + FLOOR_H} L ${BX} ${y} L ${BX + BW} ${y} L ${BX + BW} ${y + FLOOR_H}`}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="4 4"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
              <line x1={BX - 4} y1={y + FLOOR_H} x2={BX + BW + 4} y2={y + FLOOR_H} stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
            </g>
          );
        }

        return (
          <FloorDraw key={i} i={i} progress={progress} dayWindow={dayWindow}>
            {isActive && (
              <>
                {/* The room, lit from inside. */}
                <rect x={BX + 1} y={y + 1} width={BW - 2} height={FLOOR_H - 1} fill="url(#room-glow)" />
                {/* Desk + lamp: 2-3 tiny ink strokes of interior life. */}
                <line x1={BX + BW * 0.32} y1={y + FLOOR_H - 10} x2={BX + BW * 0.62} y2={y + FLOOR_H - 10} stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
                <line x1={BX + BW * 0.56} y1={y + FLOOR_H - 10} x2={BX + BW * 0.56} y2={y + FLOOR_H - 22} stroke="currentColor" strokeWidth="0.9" opacity="0.8" />
                <path d={`M ${BX + BW * 0.53} ${y + FLOOR_H - 22} L ${BX + BW * 0.59} ${y + FLOOR_H - 22} L ${BX + BW * 0.56} ${y + FLOOR_H - 27} Z`} fill="currentColor" opacity="0.75" />
              </>
            )}
            {walls}
          </FloorDraw>
        );
      })}

      {/* Roofline above floor 10. */}
      <line x1={BX - 10} y1={floorTopY(N - 1)} x2={BX + BW + 10} y2={floorTopY(N - 1)} stroke="currentColor" strokeWidth={day >= N - 1 ? 1.5 : 1} strokeDasharray={day >= N - 1 ? undefined : "4 4"} opacity={day >= N - 1 ? 0.9 : 0.3} />

      {/* Labels: straight leader to a fixed right column — never
          crossing a neighbour (the strikethrough bug). */}
      {DAYS.map((d, i) => {
        const isGhost = i > day;
        const isActive = i === day;
        const labelY = floorTopY(i) + FLOOR_H / 2;
        return (
          <g key={`lbl-${i}`}>
            <line
              x1={BX + BW + 8}
              y1={labelY}
              x2={LABEL_X - 158}
              y2={labelY}
              stroke="currentColor"
              strokeWidth="0.6"
              strokeDasharray={isGhost ? "3 3" : undefined}
              opacity={isGhost ? 0.22 : 0.4}
            />
            <text
              x={LABEL_X}
              y={labelY + 3}
              textAnchor="end"
              fontSize="10.5"
              fontWeight="500"
              fontFamily="var(--font-jetbrains-mono), monospace"
              fill={isActive ? "#4b28ff" : "currentColor"}
              opacity={isGhost ? 0.28 : isActive ? 1 : 0.6}
              letterSpacing="0.08em"
            >
              {String(i + 1).padStart(2, "0")} · {d.layer.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* Door on floor 10 (seam №03→№04), hinged at the right wall. */}
      <motion.g
        style={{
          rotate: doorRotate,
          /* Hinge on the door's own left jamb — fill-box keeps the
             origin in the door's space regardless of viewBox scale. */
          transformBox: "fill-box",
          originX: 0,
          originY: 1,
        }}
      >
        <rect x={BX + BW - 26} y={floorTopY(N - 1) + FLOOR_H - 24} width="16" height="22" stroke="currentColor" strokeWidth="1" fill="none" opacity={day >= N - 1 ? 0.85 : 0.3} strokeDasharray={day >= N - 1 ? undefined : "3 3"} />
      </motion.g>

      {/* Scale ruler under the foundation. */}
      <g opacity="0.35">
        <line x1={BX} y1={GROUND_Y + 34} x2={BX + BW} y2={GROUND_Y + 34} stroke="currentColor" strokeWidth="0.6" />
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={i} x1={BX + (i / 4) * BW} y1={GROUND_Y + 30} x2={BX + (i / 4) * BW} y2={GROUND_Y + 38} stroke="currentColor" strokeWidth="0.6" />
        ))}
        <text x={BX + BW} y={GROUND_Y + 50} textAnchor="end" fontSize="8.5" fontFamily="var(--font-jetbrains-mono), monospace" fill="currentColor" letterSpacing="0.08em">
          0M–20M
        </text>
      </g>
    </svg>
  );
}
