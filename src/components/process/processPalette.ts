/* /process shader palette — single source of truth.
   ─────────────────────────────────────────────────────────────
   Same contract as src/components/about/palette.ts: the hero and
   the closing billboard share ONE palette so the page bookends on
   a single instrument (light-bookend rule, docs/process-redesign-plan.md).

   /process gets its own ramp — a shade warmer than /about's pure
   lavender (one peach stop from --color-soft-warm) because the
   hero's governing idea is "light as time": the warm stop is what
   lets the dawn→noon sweep read as daylight instead of a recolor.
   Order matters — paper-shaders interpolates between adjacent stops. */
export const PROCESS_COLORS = [
  "#ffffff", // noon white
  "#f8f3ff", // pale lavender
  "#efe6ff", // soft lavender
  "#f5ddd4", // dawn peach (soft-warm family)
  "#d5c8ff", // deepest lavender
] as const;
