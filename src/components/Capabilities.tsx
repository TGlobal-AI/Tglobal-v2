import type { ReactNode } from "react";

import InkAssembly from "./capabilities/InkAssembly";

/**
 * Section 6 — "Our Capabilities" · THE INK ASSEMBLY.
 * ────────────────────────────────────────────────────────────────────────────
 * Rebuilt 2026-08 after the Living System diagram was vetoed (hub-and-
 * spoke anatomy read as generic). Ruling: general, no client cases,
 * wow-worthy. The argument is now PERFORMED instead of mapped: the
 * five system names dissolve into ink and the same ink re-forms as
 * "One nervous system." — integration as the plot, not a topology.
 *
 *    ┌────────────────────────────────────────────────────────────┐
 *    │ HOW TO EDIT THIS SECTION:                                  │
 *    │ • System names / seam tokens → capabilities/data.ts        │
 *    │ • Claim copy / choreography  → capabilities/InkAssembly    │
 *    │ • Palette (ink + violet only)→ PARTICLE_COLORS in data.ts  │
 *    └────────────────────────────────────────────────────────────┘
 *
 * The section heading lives INSIDE InkAssembly (the claim IS the
 * heading; it is real SSR text under an aria-hidden canvas). Motion:
 * scroll-scrubbed particle morph on a sticky stage — position:sticky,
 * not a GSAP pin, so Lenis and the three pinned sections above are
 * untouched. Reduced-motion parity is owned inside InkAssembly.
 * ────────────────────────────────────────────────────────────────────────────
 */

export default function Capabilities(): ReactNode {
  return (
    <section id="capabilities" className="relative w-full bg-white">
      {/* No visible eyebrow: the spectacle itself opens on
          "Our Capabilities" set in particle ink at center stage. */}
      <p className="sr-only">Our Capabilities</p>

      <InkAssembly />
    </section>
  );
}
