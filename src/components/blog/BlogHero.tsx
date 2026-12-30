"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

import { BlurUnblur, MaskReveal } from "@/components/primitives";
import ViewportMeshGradient from "@/components/primitives/ViewportMeshGradient";
import { WORK_HERO_COLORS } from "@/components/work/workPalette";
import { useMounted } from "@/lib/useMounted";

/**
 * BlogHero — the /blog opener, in the same visual family as the /work
 * and /about heroes: the light lavender MeshGradient (shared palette),
 * a scrim that ramps to white at the bottom, a centred focal bloom, and
 * a centred headline whose plain words mask-rise while the one italic
 * serif accent (soft violet #6b5ce7, as on /work) un-blurs into place.
 *
 * `size="index"` is the tall /blog landing hero; `size="post"` is the
 * shorter article header, which leaves room for the cover to overlap
 * its bottom edge.
 */

const SERIF = { fontFamily: "var(--font-instrument-serif), Georgia, serif", fontWeight: 400 } as const;

export default function BlogHero({
  id,
  title,
  accent,
  eyebrow,
  size = "index",
  children,
}: {
  id: string;
  title: string;
  accent?: string;
  eyebrow?: ReactNode;
  size?: "index" | "post";
  children?: ReactNode;
}) {
  const at = accent ? title.indexOf(accent) : -1;
  const before = at >= 0 ? title.slice(0, at).trimEnd() : title;
  const accentText = at >= 0 && accent ? accent : "";
  const after = at >= 0 && accent ? title.slice(at + accent.length).trimStart() : "";

  const isIndex = size === "index";
  /* Animated MaskReveal words carry their own 0.22em trailing gap; the
     static (SSR / reduced-motion) path is plain text and needs a real
     space before the accent instead. */
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();
  const gapBeforeAccent = before && (!mounted || reduceMotion) ? " " : null;

  return (
    <section
      aria-labelledby={id}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${
        isIndex ? "min-h-[78svh] pt-32 pb-24 sm:pt-36" : "min-h-[72svh] pt-32 pb-40 sm:pt-36 sm:pb-48"
      }`}
      style={{ background: WORK_HERO_COLORS[1] }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
        <ViewportMeshGradient
          style={{ width: "100%", height: "100%" }}
          colors={[...WORK_HERO_COLORS]}
          distortion={0.6}
          swirl={0.45}
          grainMixer={0.32}
          grainOverlay={0.16}
          speed={0.32}
          maxPixelCount={1_440_000}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 55%, rgba(255,255,255,0.55) 80%, rgba(255,255,255,1) 100%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 48%, rgba(189,112,246,0.22) 0%, rgba(107,92,231,0.08) 40%, rgba(244,238,249,0) 75%)",
        }}
      />

      <div className="relative z-[3] mx-auto flex w-full max-w-[1180px] flex-col items-center px-6 text-center sm:px-10">
        {eyebrow ? (
          <div
            className="flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.22em] text-foreground-mid"
            style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
          >
            {eyebrow}
          </div>
        ) : null}

        <h1
          id={id}
          className="mt-6 font-medium leading-[1.04] text-foreground text-balance sm:mt-8"
          style={{
            fontSize: isIndex ? "clamp(44px, 8vw, 112px)" : "clamp(36px, 5.6vw, 78px)",
            letterSpacing: "-0.045em",
          }}
        >
          {/* The sr-only full title keeps the accessible name one clean
              sentence; the animated pieces below are aria-hidden. */}
          <span className="sr-only">{title}</span>
          <span aria-hidden>
            {before ? <MaskReveal text={before} as="span" className="inline" stagger={0.05} duration={0.9} /> : null}
            {accentText ? (
              <>
                {gapBeforeAccent}
                <BlurUnblur
                  text={accentText}
                  as="span"
                  className="inline italic text-[#6b5ce7]"
                  style={{ ...SERIF, paddingRight: "0.12em" }}
                  stagger={0.06}
                  duration={1}
                />
              </>
            ) : null}
            {after ? (
              <>
                {" "}
                <MaskReveal text={after} as="span" className="inline" stagger={0.05} duration={0.9} />
              </>
            ) : null}
          </span>
        </h1>

        {children}
      </div>
    </section>
  );
}
