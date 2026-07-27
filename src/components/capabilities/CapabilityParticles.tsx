"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

import { useMounted } from "@/lib/useMounted";
import {
  DIAGRAM_NODE_POS,
  DIAGRAM_VIEWBOX,
  EMPHASIS,
  PARTICLE_COLORS,
  type IndustryKey,
  type NodeKey,
} from "./data";

/* CapabilityParticles — the system's MATTER.
   ─────────────────────────────────────────────────────────────
   A canvas-2D layer positioned exactly over the SVG diagram (same
   geometry via data.ts). Each capability hex owns a cluster of
   particles that drift lazily at rest — the system has substance,
   not just wireframe. The oh-damn beat: switch industries and the
   matter SCATTERS in a radial burst, hangs mid-air for a breath,
   then snaps home — emphasised clusters land bright, de-emphasised
   ones settle faint. Same matter, new configuration: the section's
   argument, made physical.

   Engineering rules honoured (see docs/capabilities-redesign-plan.md):
   • RAF + refs only — zero React state in the hot path.
   • Reduced motion: no RAF loop at all; one static frame of the
     resting clusters is drawn on mount and on industry change the
     frame redraws instantly. Identical layout, zero choreography.
   • Touch (pointer: coarse): scatter is disabled — burst physics
     feel wrong against a tap — clusters crossfade emphasis instead.
   • Firefox budget: ≤240 particles desktop / 140 small screens
     (research puts SpiderMonkey jank well above this), plain
     ctx.arc fills, no shadows, no filters.
   • Palette: PARTICLE_COLORS (brand + ink) only; variance via alpha.
   • DPR-aware sizing via ResizeObserver, redraw deferred while a
     scatter is mid-flight. */

const SCATTER_MS = 620;
const CLUSTER_RADIUS = 62; // viewBox units around each hex centre
const NODE_KEYS = Object.keys(DIAGRAM_NODE_POS) as NodeKey[];

interface Particle {
  node: NodeKey;
  /* Home offset from node centre, viewBox units. */
  hx: number;
  hy: number;
  /* Live position (viewBox units). */
  x: number;
  y: number;
  /* Scatter velocity, set at burst time. */
  vx: number;
  vy: number;
  r: number;
  color: string;
  baseAlpha: number;
  /* Per-particle drift phase so the idle float isn't synchronized. */
  phase: number;
}

function easeBackOut(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function spawn(count: number): Particle[] {
  const per = Math.floor(count / NODE_KEYS.length);
  const out: Particle[] = [];
  for (const node of NODE_KEYS) {
    for (let i = 0; i < per; i++) {
      /* Ring-biased cluster: sqrt keeps density even across the disc. */
      const ang = Math.random() * Math.PI * 2;
      const rad = Math.sqrt(Math.random()) * CLUSTER_RADIUS;
      const hx = Math.cos(ang) * rad;
      const hy = Math.sin(ang) * rad;
      out.push({
        node,
        hx,
        hy,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        r: 1.3 + Math.random() * 1.5,
        color: PARTICLE_COLORS[i % 2 === 0 ? 0 : 1]!,
        baseAlpha: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }
  return out;
}

interface CapabilityParticlesProps {
  industry: IndustryKey;
  /** Increment to fire a scatter (parent debounces). */
  scatterKey: number;
}

export default function CapabilityParticles({ industry, scatterKey }: CapabilityParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mounted = useMounted();
  const reduce = useReducedMotion();

  const particlesRef = useRef<Particle[]>([]);
  const industryRef = useRef<IndustryKey>("all");
  const scatterStartRef = useRef<number>(-1);
  const lastScatterKeyRef = useRef<number>(scatterKey);

  /* Ref sync in an effect (React 19 forbids ref writes during render).
     Declared BEFORE the main effect so a same-commit industry change
     is visible to the redraw below. */
  useEffect(() => {
    industryRef.current = industry;
  }, [industry]);

  useEffect(() => {
    if (!mounted) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.innerWidth < 768;
    if (particlesRef.current.length === 0) {
      particlesRef.current = spawn(small ? 140 : 240);
    }

    let raf = 0;
    let scale = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      scale = (rect.width / DIAGRAM_VIEWBOX.w) * dpr;
    };
    resize();
    const ro = new ResizeObserver(() => {
      /* Defer resize while a scatter is mid-flight (assassin FIX 9). */
      if (scatterStartRef.current < 0) resize();
    });
    ro.observe(canvas);

    const draw = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const emphasised = EMPHASIS[industryRef.current];
      const t =
        scatterStartRef.current >= 0
          ? Math.min(1, (now - scatterStartRef.current) / SCATTER_MS)
          : -1;
      if (t === 1) scatterStartRef.current = -1;

      for (const p of particlesRef.current) {
        const home = DIAGRAM_NODE_POS[p.node];
        const dim = !emphasised.includes(p.node);
        let px: number;
        let py: number;
        let alpha = p.baseAlpha * (dim ? 0.28 : 1);

        if (t >= 0 && t < 1 && !reduce) {
          if (t < 0.24) {
            /* Burst: fly outward along the stored velocity. */
            const k = t / 0.24;
            px = p.x + p.vx * k;
            py = p.y + p.vy * k;
            alpha *= 1 - 0.55 * k;
          } else {
            /* Reform: elastic snap home from the burst apex. */
            const k = easeBackOut((t - 0.24) / 0.76);
            px = p.x + p.vx + (p.hx - (p.x + p.vx)) * k;
            py = p.y + p.vy + (p.hy - (p.y + p.vy)) * k;
            alpha *= 0.45 + 0.55 * Math.min(1, k);
          }
        } else {
          /* Idle drift — tiny orbital float, frozen under reduced motion. */
          const drift = reduce ? 0 : 3.2;
          px = p.hx + Math.sin(now / 1400 + p.phase) * drift;
          py = p.hy + Math.cos(now / 1700 + p.phase) * drift;
          p.x = px;
          p.y = py;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc((home.x + px) * scale, (home.y + py) * scale, p.r * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    if (reduce) {
      /* One static frame; industry changes re-render via the effect
         below — no loop, no choreography, identical layout. */
      draw(0);
    } else {
      const loop = (now: number) => {
        draw(now);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    /* Scatter trigger — parent bumps scatterKey on industry click.
       Disabled on touch (crossfade only) and under reduced motion. */
    if (scatterKey !== lastScatterKeyRef.current) {
      lastScatterKeyRef.current = scatterKey;
      if (!reduce && !coarse && scatterStartRef.current < 0) {
        for (const p of particlesRef.current) {
          const ang = Math.atan2(p.hy, p.hx) + (Math.random() - 0.5) * 1.05;
          const speed = 55 + Math.random() * 75;
          p.vx = Math.cos(ang) * speed;
          p.vy = Math.sin(ang) * speed;
        }
        scatterStartRef.current = performance.now();
      }
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [mounted, reduce, scatterKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
