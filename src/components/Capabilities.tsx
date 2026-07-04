import type { ReactNode } from "react";

import { AnimateIn } from "@/components/primitives";
import WorkMarquee from "@/components/work/WorkMarquee";
import LivingSystem from "./capabilities/LivingSystem";
import { SEAM_TOKENS } from "./capabilities/data";

/**
 * Section 6 — "Our Capabilities" · THE LIVING SYSTEM.
 * ────────────────────────────────────────────────────────────────────────────
 * Redesigned 2026-07 (concept panel, "The Living System" hybrid — see
 * docs/capabilities-redesign-plan.md for the research trail).
 *
 * The argument: we don't build six tools — we build ONE nervous system.
 * Scroll draws the beams that light it up; the industry switchboard
 * reshapes it without ever dimming the spine.
 *
 *    ┌────────────────────────────────────────────────────────────┐
 *    │ HOW TO EDIT THIS SECTION:                                  │
 *    │ • Copy / captions / metrics  → capabilities/data.ts        │
 *    │   (metrics MUST trace to src/app/work/data.ts)             │
 *    │ • Diagram geometry / colors  → capabilities/SystemDiagram  │
 *    │ • Choreography / switchboard → capabilities/LivingSystem   │
 *    │ • Seam ribbon tokens         → SEAM_TOKENS in data.ts      │
 *    └────────────────────────────────────────────────────────────┘
 *
 * Motion: scroll-scrubbed beam draw (framer useScroll — no pin; three
 * pinned sections already live above), ScrambleSwap caption morphs,
 * NumberTicker proof, counter-woven WorkMarquee seam. Reduced-motion
 * parity is owned inside LivingSystem (progress → 1) and the
 * primitives; this file stays a server component.
 * ────────────────────────────────────────────────────────────────────────────
 */

export default function Capabilities(): ReactNode {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="relative w-full bg-white"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[clamp(40px,4.44vw,64px)] px-6 pt-16 sm:px-8 md:pt-20 lg:px-20 lg:pt-[88px]">
        <AnimateIn>
          <div className="flex flex-col items-center gap-[clamp(12px,1.1vw,16px)] text-center">
            <p className="eyebrow m-0">Our Capabilities</p>
            <h2
              id="capabilities-heading"
              className="m-0 max-w-[900px]"
              style={{
                fontSize: "clamp(32px, 4.44vw, 64px)",
                color: "#000000",
                fontWeight: 500,
                lineHeight: 1.1,
                letterSpacing: "-0.06em",
              }}
            >
              Everything You Need to Build, Built In
            </h2>
          </div>
        </AnimateIn>

        <LivingSystem />
      </div>

      {/* Seam — counter-woven capability/proof ribbon carrying the
          section out, same kinetic device that stitches /work. */}
      <div className="mt-14 md:mt-16 lg:mt-20">
        <WorkMarquee items={SEAM_TOKENS} variant="paper" speed={40} />
      </div>
    </section>
  );
}
