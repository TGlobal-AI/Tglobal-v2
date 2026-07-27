"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

import {
  DIAGRAM_HUB,
  DIAGRAM_NODE_POS,
  EMPHASIS,
  type IndustryKey,
  type NodeKey,
} from "./data";

/* SystemDiagram — the nervous system, drawn live.
   ─────────────────────────────────────────────────────────────
   One hub ("APIs · middleware" — deliberately the SPINE, not a node:
   integration isn't one of six capabilities, it's the thing the other
   five stand on) wired to five capability hexagons. Scroll progress
   0→1 draws each wire outward from the hub (framer `pathLength`) and
   lights each node as its wire arrives — the section's first
   spectacle: watch the system come alive.

   The `industry` prop is the second spectacle: selecting an industry
   re-weights node opacity (CSS transition — survives reduced motion
   as a pure color/opacity change) while the spine stays at full
   strength. Emphasis shifts; integration never does.

   Reduced motion: the parent drives `progress` to 1 immediately, so
   the diagram renders fully lit with zero choreography. No JSX
   branches on motion state — the same tree serves both.

   Firefox: wires are stroked SVG paths (pathLength), glows are
   opacity + stroke swaps. No filter:blur(), no luminance masks. */

const INK = "#0A0A14";
const BRAND = "#4B28FF";
const WIRE = "#E4E2EE";
const NODE_STROKE = "#D9D9E3";
const LAVENDER = "#F6F1FF";

/* Geometry — viewBox 760×520, hub centred, shared with the particle
   canvas via data.ts (single source of truth). Node positions picked
   so wires never cross and Healthcare (the metric-bearing capability)
   sits top-centre stage. */
const HUB = DIAGRAM_HUB;
const NODE_POS = DIAGRAM_NODE_POS;

/** Flat-top hexagon path around (0,0), circumradius r. Precomputed
    constants (cos/sin of 0°,60°,…) — no runtime trig, SSR-stable. */
function hexPath(r: number): string {
  const pts = [
    [r, 0],
    [r / 2, (r * 0.866025).toFixed(3)],
    [-r / 2, (r * 0.866025).toFixed(3)],
    [-r, 0],
    [-r / 2, (-r * 0.866025).toFixed(3)],
    [r / 2, (-r * 0.866025).toFixed(3)],
  ];
  return `M${pts.map((p) => p.join(",")).join("L")}Z`;
}
const NODE_HEX = hexPath(56);
const ORDER: readonly NodeKey[] = ["healthcare", "erp", "billing", "crm", "inventory"];

/** Per-node stagger window inside the master 0→1 progress. */
function windowFor(i: number): [number, number] {
  const start = 0.06 + i * 0.13;
  return [start, start + 0.24];
}

interface WireProps {
  node: NodeKey;
  index: number;
  progress: MotionValue<number>;
}

/** Grey base wire (always visible: the unlit wiring) + brand beam
    that draws over it as progress crosses this node's window. */
function Wire({ node, index, progress }: WireProps) {
  const { x, y } = NODE_POS[node];
  const [a, b] = windowFor(index);
  const pathLength = useTransform(progress, [a, b], [0, 1], { clamp: true });
  /* Slight curve toward the hub's vertical axis so wires read as
     organic circuitry, not a star chart. */
  const d = `M${HUB.x},${HUB.y} Q${(HUB.x + x) / 2},${(HUB.y + y) / 2 + (y > HUB.y ? 26 : -26)} ${x},${y}`;

  return (
    <g>
      <path d={d} fill="none" stroke={WIRE} strokeWidth={2} />
      <motion.path
        d={d}
        fill="none"
        stroke={BRAND}
        strokeWidth={2.5}
        strokeLinecap="round"
        style={{ pathLength }}
      />
    </g>
  );
}

interface NodeProps {
  node: NodeKey;
  label: string;
  index: number;
  progress: MotionValue<number>;
  dimmed: boolean;
}

function NodeHex({ node, label, index, progress, dimmed }: NodeProps) {
  const { x, y } = NODE_POS[node];
  const [, b] = windowFor(index);
  /* The node "catches" the beam: lavender fill + brand stroke fade in
     as the wire completes. */
  const lit = useTransform(progress, [b - 0.05, b + 0.04], [0, 1], { clamp: true });

  return (
    <g
      transform={`translate(${x} ${y})`}
      className="transition-opacity duration-300 ease-out"
      opacity={dimmed ? 0.35 : 1}
    >
      <path d={NODE_HEX} fill="#ffffff" stroke={NODE_STROKE} strokeWidth={1.5} />
      <motion.path
        d={NODE_HEX}
        fill={LAVENDER}
        stroke={BRAND}
        strokeWidth={1.5}
        style={{ opacity: lit }}
      />
      <text
        textAnchor="middle"
        dominantBaseline="middle"
        fill={INK}
        fontSize={15}
        fontWeight={500}
        letterSpacing="-0.02em"
      >
        {label}
      </text>
    </g>
  );
}

interface SystemDiagramProps {
  /** Master choreography value, 0→1. Parent owns the scroll binding
      and the reduced-motion short-circuit (drives it straight to 1). */
  progress: MotionValue<number>;
  industry: IndustryKey;
  labels: Readonly<Record<NodeKey, string>>;
  /** True when the user has stopped scrolling ≥1.2s — the hub
      "breathes" (opacity pulse, pure CSS, motion-reduce:none) so the
      system reads as alive and waiting. SSR renders false. */
  idle?: boolean;
}

export default function SystemDiagram({ progress, industry, labels, idle = false }: SystemDiagramProps) {
  const emphasised = EMPHASIS[industry];
  /* Hub pulses to full brand as the first wires launch. */
  const hubLit = useTransform(progress, [0, 0.12], [0, 1], { clamp: true });

  return (
    <svg
      viewBox="0 0 760 520"
      role="img"
      aria-label="System diagram: ERP, CRM, Billing, Inventory, and Healthcare capabilities wired to one APIs and middleware spine"
      className="block h-auto w-full select-none"
    >
      {ORDER.map((n, i) => (
        <Wire key={n} node={n} index={i} progress={progress} />
      ))}

      {/* Hub — the spine. Never dims with industry selection; breathes
          when the page goes quiet (class gated by idle, animation
          killed by motion-reduce in globals.css). */}
      <g transform={`translate(${HUB.x} ${HUB.y})`}>
        <rect
          x={-92}
          y={-34}
          width={184}
          height={68}
          rx={16}
          fill={INK}
          className={idle ? "hub-breathe motion-reduce:[animation:none]" : undefined}
        />
        <motion.rect
          x={-92}
          y={-34}
          width={184}
          height={68}
          rx={16}
          fill="none"
          stroke={BRAND}
          strokeWidth={2}
          style={{ opacity: hubLit }}
        />
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          y={-7}
          fill="#ffffff"
          fontSize={15}
          fontWeight={500}
          letterSpacing="-0.02em"
        >
          APIs · middleware
        </text>
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          y={13}
          fill="#9d90ff"
          fontSize={10.5}
          fontFamily="ui-monospace, Menlo, monospace"
          letterSpacing="0.14em"
        >
          ONE SPINE
        </text>
      </g>

      {ORDER.map((n, i) => (
        <NodeHex
          key={n}
          node={n}
          label={labels[n]}
          index={i}
          progress={progress}
          dimmed={!emphasised.includes(n)}
        />
      ))}
    </svg>
  );
}
