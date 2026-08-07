"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import ViewportMeshGradient from "@/components/primitives/ViewportMeshGradient";

import MagneticPill from "@/components/primitives/MagneticPill";
import MaskReveal from "@/components/primitives/MaskReveal";
import ScrubScale from "@/components/primitives/ScrubScale";
import { useInView } from "@/lib/useInView";

import { BILLBOARD } from "./processContent";
import { PROCESS_COLORS } from "./processPalette";

/* № 06 — YOUR MONDAY IS OPEN.
   ─────────────────────────────────────────────────────────────
   The billboard close on the hero's own shader — the light
   bookend (AboutCTA/WorkCTA pattern, docs/process-redesign-plan.md
   § 3.06). Replaces the old dark rounded card and its
   Firefox-broken blur(140px) glows: every layer here is a baked
   gradient or the shared MeshGradient, no filters.

   Centred single column: № label → headline (italic accent on
   "Monday") → the three-things ask → dominant pill + demoted
   text link. The sprint-day HUD lands on "MON — yours" over this
   section, closing the time mechanic. */

export default function ProcessBillboard() {
  const [shaderRef, shaderInView] = useInView<HTMLElement>({
    rootMargin: "300px",
    threshold: 0,
  });
  const [bloomActive, setBloomActive] = useState(false);
  const bloomListenerRef = useRef(false);

  useEffect(() => {
    if (bloomListenerRef.current) return;
    bloomListenerRef.current = true;

    const handleFinalSeal = () => {
      setBloomActive(true);
    };

    window.addEventListener("tg:final-seal", handleFinalSeal);
    return () => {
      window.removeEventListener("tg:final-seal", handleFinalSeal);
    };
  }, []);

  return (
    <section
      ref={shaderRef}
      id="process-billboard"
      aria-labelledby="process-billboard-heading"
      className="relative isolate flex min-h-[92svh] w-full items-center justify-center overflow-hidden py-20 sm:py-24"
      style={{ background: "var(--color-paper-alt, #f4eef9)" }}
    >
      {/* ── Layer 0: the hero's shader — bookend ─────────────── */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <ViewportMeshGradient
          style={{ width: "100%", height: "100%" }}
          colors={[...PROCESS_COLORS]}
          distortion={0.55}
          swirl={0.4}
          grainMixer={0.32}
          grainOverlay={0.16}
          speed={shaderInView ? 0.28 : 0}
          maxPixelCount={1_440_000}
        />
      </div>

      {/* ── Layer 1: seams — terms border above, footer below ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 18%, rgba(255,255,255,0) 62%, rgba(255,255,255,0.75) 92%, #ffffff 100%)",
        }}
      />

      {/* ── Layer 2: noon bloom — it is Monday morning, lit ──── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 46%, rgba(189,112,246,0.22) 0%, rgba(107,92,231,0.1) 42%, rgba(244,238,249,0) 75%)",
          opacity: bloomActive ? 1 : 0.5,
        }}
      />

      {/* ── Layer 3: content ─────────────────────────────────── */}
      <div className="relative z-[3] mx-auto flex w-full max-w-[1200px] flex-col items-center px-6 text-center sm:px-8">
        <p
          className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid"
          style={{
            fontFamily:
              "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
          }}
        >
          <span className="tabular-nums">№ 06</span>
          <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
          <span>Your move</span>
        </p>

        <ScrubScale scaleTo={1.03} opacityTo={1}>
          <h2
            id="process-billboard-heading"
            className="mt-7 font-medium leading-[1.05] text-foreground"
            style={{
              fontSize: "clamp(34px, 7vw, 84px)",
              letterSpacing: "-0.045em",
            }}
          >
            <MaskReveal
              text={BILLBOARD.headlineBefore}
              as="span"
              className="inline"
              stagger={0.05}
              duration={0.9}
            />{" "}
            <span
              className="italic text-primary"
              style={{
                fontFamily: "var(--font-instrument-serif), Georgia, serif",
              }}
            >
              {BILLBOARD.accent}
            </span>{" "}
            <MaskReveal
              text={BILLBOARD.headlineAfter}
              as="span"
              className="inline"
              stagger={0.05}
              duration={0.9}
            />
          </h2>
        </ScrubScale>

        <p className="mt-7 max-w-[56ch] text-balance text-base leading-[1.55] text-foreground-mid sm:text-lg">
          {BILLBOARD.body}
        </p>

        <div className="mt-10 flex flex-col items-center gap-5">
          <MagneticPill
            href={BILLBOARD.primaryHref}
            variant="primary"
            cursorText="let's ship"
          >
            {BILLBOARD.primaryCta} <ArrowRight aria-hidden size={18} />
          </MagneticPill>
          <Link
            href={BILLBOARD.secondaryHref}
            data-cursor-text="see the work"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-mid transition-colors hover:text-foreground"
            style={{ letterSpacing: "-0.01em" }}
          >
            {BILLBOARD.secondaryCta} <ArrowUpRight aria-hidden size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
