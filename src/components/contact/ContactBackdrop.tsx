"use client";

import { MeshGradient } from "@paper-design/shaders-react";

/* The About-hero shader, promoted to a page-wide backdrop for
   /contact-us: one fixed viewport-sized layer that all three sections
   scroll over, so the background never changes between them (the
   About promise, applied to the whole page). Same distortion, swirl
   and grain as the About hero; two deliberate deviations, both
   Rhyth-ruled: the lavender stops run deeper ("sharper tint") and the
   flow runs quicker. A flat white veil keeps the record's small mono
   type legible over the deepest stops.

   One shader instance for the whole page. The Footer paints its own
   opaque ground above this layer, which is where the backdrop ends. */

const CONTACT_COLORS = [
  "#ffffff", // white
  "#f3ecff", // pale lavender
  "#e2d5ff", // soft lavender, deeper than the About stop
  "#cbb5ff", // mid lavender
  "#a98fff", // deepest stop, the "sharper" end
] as const;

export default function ContactBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <MeshGradient
        style={{ width: "100%", height: "100%" }}
        colors={[...CONTACT_COLORS]}
        distortion={0.6}
        swirl={0.45}
        grainMixer={0.32}
        grainOverlay={0.16}
        speed={0.5}
        maxPixelCount={1_440_000}
      />
      <div
        className="absolute inset-0"
        style={{ background: "rgba(255,255,255,0.5)" }}
      />
    </div>
  );
}
