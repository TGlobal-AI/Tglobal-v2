"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import MagneticPill from "@/components/primitives/MagneticPill";
import MaskReveal from "@/components/primitives/MaskReveal";
import RotatingWord from "@/components/primitives/RotatingWord";
import ScrubScale from "@/components/primitives/ScrubScale";
import ViewportMeshGradient from "@/components/primitives/ViewportMeshGradient";
import { WORK_HERO_COLORS } from "@/components/work/workPalette";
import { useInView } from "@/lib/useInView";

/* Verbs the italic accent cycles through: "Let's {scope} it." Kept to
   similar widths, since RotatingWord pins its slot to the longest. */
const VERBS = ["scope", "price", "build", "start"] as const;

/**
 * BlogCTA — the closing bookend for /blog and every post. Same build as
 * the /work CTA: the hero's lavender MeshGradient again, a vignette into
 * white at both ends, a centred focal bloom, a mask-rising headline with
 * a rotating italic accent, one MagneticPill and one quiet text link.
 */
export default function BlogCTA() {
  const [ref, inView] = useInView<HTMLElement>({ rootMargin: "300px", threshold: 0 });

  return (
    <section
      ref={ref}
      aria-labelledby="blog-cta-heading"
      className="relative isolate flex min-h-[80svh] w-full items-center justify-center overflow-hidden py-24 sm:py-28"
      style={{ background: "var(--color-paper-alt, #f4eef9)" }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <ViewportMeshGradient
          style={{ width: "100%", height: "100%" }}
          colors={[...WORK_HERO_COLORS]}
          distortion={0.6}
          swirl={0.45}
          grainMixer={0.32}
          grainOverlay={0.16}
          speed={inView ? 0.32 : 0}
          maxPixelCount={1_440_000}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 24%, rgba(255,255,255,0) 65%, rgba(255,255,255,0.7) 92%, rgba(255,255,255,1) 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 48%, rgba(189,112,246,0.28) 0%, rgba(107,92,231,0.12) 40%, rgba(244,238,249,0) 75%)",
        }}
      />

      <div className="relative z-[3] mx-auto flex w-full max-w-[1280px] flex-col items-center px-6 text-center sm:px-8 lg:px-14">
        <p
          className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid"
          style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
        >
          <span>Read enough?</span>
          <span aria-hidden className="h-px w-8 bg-foreground-mid/40" />
          <span>Next step</span>
        </p>

        <ScrubScale scaleTo={1.03} opacityTo={1}>
          <h2
            id="blog-cta-heading"
            className="mt-6 font-medium leading-[1.05] text-foreground sm:mt-8"
            style={{ fontSize: "clamp(38px, 7vw, 96px)", letterSpacing: "-0.045em" }}
          >
            <MaskReveal text="Got a build in mind?" as="span" className="block" stagger={0.05} duration={0.9} />
            <span className="mt-1 block whitespace-nowrap">
              Let&apos;s{" "}
              <span
                className="italic text-[#6b5ce7]"
                style={{
                  fontFamily: "var(--font-instrument-serif), Georgia, serif",
                  fontWeight: 400,
                  paddingRight: "0.18em",
                }}
              >
                <RotatingWord words={VERBS} interval={2400} duration={0.55} />
              </span>
              it.
            </span>
          </h2>
        </ScrubScale>

        <p className="mt-7 max-w-[60ch] text-balance text-base leading-[1.55] text-foreground-mid sm:mt-10 sm:text-lg lg:text-xl">
          Book a 30-minute call. A one-page sprint plan comes back within 48 hours: fixed cost, fixed deadline,
          fixed scope.
        </p>

        <div className="mt-9 flex flex-col items-center gap-5 sm:mt-12">
          <MagneticPill
            href="#book-a-call"
            variant="primary"
            strength={0.22}
            cursorText="Let's talk"
            ariaLabel="Book a call with TGlobal"
          >
            Book a call <ArrowRight aria-hidden size={18} />
          </MagneticPill>
          <Link
            href="/process"
            data-cursor-text="the method"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground-mid transition-colors hover:text-foreground"
            style={{ letterSpacing: "-0.01em" }}
          >
            See how we work <ArrowUpRight aria-hidden size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
