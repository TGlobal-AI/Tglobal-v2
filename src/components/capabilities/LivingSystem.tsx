"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

import { NumberTicker, ScrambleSwap } from "@/components/primitives";
import { useMounted } from "@/lib/useMounted";
import CapabilityParticles from "./CapabilityParticles";
import SystemDiagram from "./SystemDiagram";
import {
  CAPABILITY_NODES,
  EMPHASIS,
  INDUSTRIES,
  STAGE_METRICS,
  type IndustryKey,
  type NodeKey,
} from "./data";

/* LivingSystem — "THE SYSTEM LIGHTS UP → THE SYSTEM RESHAPES".
   ─────────────────────────────────────────────────────────────
   Two spectacles, one argument, nothing else on stage:

     1. LIGHTS UP — as the stage crosses the viewport, beams launch
        from the middleware spine and draw outward; each capability
        hex catches its beam and lights. The MedCollect proof ticks
        up beside the narrative. No pin — the choreography rides raw
        scroll progress, so the user never loses the wheel (three
        pinned sections already live above this one).

     2. RESHAPES — an industry switchboard re-weights the same
        diagram: Healthcare emphasises Healthcare + Billing, Fintech
        emphasises Billing + CRM… captions scramble-swap to the
        industry's language. The spine never dims.

   The argument: we don't build six tools — we build one nervous
   system, and it reshapes to your industry without rewiring.

   Reduced motion (useMounted gate, no JSX branching):
     • progress is driven to 1 in the effect — the diagram renders
       fully lit, zero choreography, identical layout.
     • captions render as plain text instead of ScrambleSwap.
     • NumberTicker gates itself (renders final values).
   Firefox: SVG pathLength beams + opacity — no blurs, no masks. */

const BODY_COLOR = "#63636b";

/** ScrambleSwap with the reduced-motion/SSR gate the primitive itself
    doesn't have. Pre-mount and motion-off render the plain string —
    server and first client paint always match. */
function SwapText({ text, className }: { text: string; className?: string }) {
  const mounted = useMounted();
  const reduce = useReducedMotion();
  if (!mounted || reduce) return <span className={className}>{text}</span>;
  return <ScrambleSwap text={text} className={className} />;
}

function StageMetrics() {
  return (
    <dl className="m-0 flex flex-wrap gap-x-10 gap-y-5 border-t border-[#ececf1] pt-6">
      {STAGE_METRICS.map((m) => (
        <div key={m.label} className="flex flex-col gap-1">
          <dt className="sr-only">{m.label}</dt>
          <dd
            className="m-0 font-medium tabular-nums"
            style={{ fontSize: "clamp(26px, 2.2vw, 32px)", color: "#0A0A14", letterSpacing: "-0.04em" }}
          >
            <NumberTicker value={m.value} prefix={"prefix" in m ? m.prefix : undefined} suffix={m.suffix} />
          </dd>
          <dd className="m-0 text-[12px]" style={{ color: BODY_COLOR }}>
            {m.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function LivingSystem() {
  const stageRef = useRef<HTMLDivElement>(null);
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const [industry, setIndustry] = useState<IndustryKey>("all");
  /* Bumped on every industry click — tells the particle layer to run
     one scatter/reform choreography (it self-gates touch + reduce). */
  const [scatterKey, setScatterKey] = useState(0);
  /* True after 1.2s without scroll movement — the hub breathes. */
  const [idle, setIdle] = useState(false);

  /* Master choreography value. Scroll drives it for motion users;
     reduced-motion users get 1 immediately after mount. The MotionValue
     identity never changes and styles never swap number↔MotionValue
     (both known freeze/hydration traps). */
  const progress = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start 0.9", "center 0.38"],
  });

  /* Single subscription point — the reduced-motion gate lives in the
     effect body, not in JSX (SSR-safe per the house useMounted rule).
     SSR paints progress=0 for everyone; motion users get the scroll
     binding, reduced-motion users get the finished system instantly. */
  useEffect(() => {
    if (!mounted) return;
    if (reduce) {
      progress.set(1);
      return;
    }
    progress.set(scrollYProgress.get());
    return scrollYProgress.on("change", (v) => progress.set(v));
  }, [mounted, reduce, progress, scrollYProgress]);

  /* Idle detection for the hub breathing — quiet scroll for 1.2s with
     the system at least partly lit. Post-mount state only (SSR and
     first client paint both render idle=false — no hydration risk).
     Reduced-motion users never get the pulse: the CSS animation is
     also killed by motion-reduce at the call site, this just avoids
     pointless state churn. */
  useEffect(() => {
    if (!mounted || reduce) return;
    let timer = window.setTimeout(() => setIdle(progress.get() > 0.15), 1200);
    const unsub = scrollYProgress.on("change", () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(progress.get() > 0.15), 1200);
    });
    return () => {
      window.clearTimeout(timer);
      unsub();
    };
  }, [mounted, reduce, progress, scrollYProgress]);

  /* Narrative + caption grid reveal rides the same progress. */
  const captionsOpacity = useTransform(progress, [0.55, 0.8], [0, 1]);
  const captionsY = useTransform(progress, [0.55, 0.8], [14, 0]);

  const labels = Object.fromEntries(
    CAPABILITY_NODES.map((c) => [c.key, c.label]),
  ) as Record<NodeKey, string>;

  return (
    <div className="flex flex-col gap-12 lg:gap-16">
      {/* ── Spectacle 1: the stage ─────────────────────────────── */}
      <div ref={stageRef} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
        {/* Diagram + its matter: the particle canvas sits exactly over
            the SVG (shared viewBox geometry via data.ts). */}
        <div className="relative">
          <SystemDiagram progress={progress} industry={industry} labels={labels} idle={idle} />
          <CapabilityParticles industry={industry} scatterKey={scatterKey} />
        </div>

        <div className="flex max-w-[460px] flex-col">
          <p className="m-0 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a8a94]">
            One spine, five systems
          </p>
          <h3
            className="m-0 mt-4"
            style={{
              fontSize: "clamp(22px, 2.1vw, 30px)",
              color: "#010101",
              fontWeight: 500,
              lineHeight: 1.14,
              letterSpacing: "-0.045em",
            }}
          >
            We don&apos;t wire six tools together. We build one nervous
            system.
          </h3>
          <p
            className="m-0 mt-4"
            style={{ fontSize: "clamp(13.5px, 0.97vw, 14.5px)", color: BODY_COLOR, lineHeight: 1.55 }}
          >
            Every capability speaks through the same data spine, so nothing
            ships as a silo. MedCollect runs on it today — Optum-integrated
            claims that close in under twelve seconds.
          </p>
          <div className="mt-7">
            <StageMetrics />
          </div>
          <p className="m-0 mt-4 text-[12px]" style={{ color: BODY_COLOR }}>
            MedCollect · US healthcare ·{" "}
            <Link href="/work" className="font-medium text-[#4B28FF]">
              see the work →
            </Link>
          </p>
        </div>
      </div>

      {/* ── Spectacle 2: the switchboard ───────────────────────── */}
      <motion.div
        style={{ opacity: captionsOpacity, y: captionsY }}
        className="flex flex-col gap-8"
      >
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Reshape the system by industry">
          <span className="mr-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#8a8a94]">
            Reshape for
          </span>
          {INDUSTRIES.map((ind) => {
            const active = industry === ind.key;
            return (
              <button
                key={ind.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (ind.key === industry) return;
                  setIndustry(ind.key);
                  setScatterKey((k) => k + 1);
                }}
                className={[
                  "rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors duration-200",
                  active
                    ? "border-[#4B28FF] bg-[#4B28FF] text-white"
                    : "border-[#e2e0ec] bg-white text-[#0A0A14] hover:border-[#4B28FF]",
                ].join(" ")}
              >
                {ind.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {CAPABILITY_NODES.map((cap) => {
            const emphasised = EMPHASIS[industry].includes(cap.key);
            return (
              <div
                key={cap.key}
                className="flex flex-col gap-2 border-t border-[#ececf1] pt-4 transition-opacity duration-300"
                style={{ opacity: emphasised ? 1 : 0.45 }}
              >
                <h4 className="m-0 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8a8a94]">
                  {cap.label}
                </h4>
                <p
                  className="m-0 min-h-[3.9em]"
                  style={{ fontSize: "13.5px", color: "#3c3c44", lineHeight: 1.45 }}
                >
                  <SwapText text={cap.captions[industry]} />
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
