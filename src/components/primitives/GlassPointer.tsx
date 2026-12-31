"use client";

import { useEffect } from "react";

/* Moves the specular highlight on Liquid Glass surfaces (.lg, .lg-dark,
 * .lg-tint) to follow the pointer, like light sliding over real glass.
 * One passive listener for the whole site, one rAF per frame; writes
 * --lg-x / --lg-y on the glass element under the pointer only. Off for
 * touch-only devices and reduced motion (the highlight then rests at
 * its default top-left position). */
export default function GlassPointer() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      if (!last) return;
      const target = last.target instanceof Element ? last.target.closest<HTMLElement>(".lg, .lg-dark, .lg-tint") : null;
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--lg-x", `${(((last.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      target.style.setProperty("--lg-y", `${(((last.clientY - r.top) / r.height) * 100 - 40).toFixed(1)}%`);
    };

    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
