"use client";

import { useEffect } from "react";
import Snap from "lenis/snap";

import { useLenis } from "@/components/primitives/SmoothScrollProvider";

/* Viewport snapping for the contact page's two closing sections.
   ─────────────────────────────────────────────────────────────
   The Open Week and the Close each fill one viewport (min-h-svh); once
   the record section ends, the scroll eases them into place instead of
   leaving them half-cut. Implemented with Lenis's own Snap add-on: CSS
   scroll-snap (and ScrollTrigger's snap tween) write scroll position
   behind Lenis's back, which desyncs its interpolation target and makes
   the next wheel tick jump. Snap rides the same pipeline, so the ease
   in/out is the house scroll feel.

   `proximity`, not `mandatory`: the Footer sits below the Close, and a
   mandatory snap would fight every attempt to reach it. Desktop only —
   on mobile these sections can run taller than the screen, and snapping
   a too-tall section traps its overflow below the fold. */

const DESKTOP = "(min-width: 1024px)";
const SNAP_IDS = ["open-week", "close"] as const;

export default function ContactSnap() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    let snap: Snap | null = null;

    const build = () => {
      if (snap) return;
      const targets = SNAP_IDS.map((id) => document.getElementById(id)).filter(
        (el): el is HTMLElement => el !== null,
      );
      if (targets.length === 0) return;
      snap = new Snap(lenis, {
        type: "proximity",
        duration: 1,
        /* Half a viewport of pull: stopping anywhere near one of these
           sections eases it into frame. The default radius was ~60px,
           which read as "sometimes it snaps, sometimes it does not". */
        distanceThreshold: "50%",
        /* House ease family (ease-out): same settle character as the
           page's cubic-bezier(0.22,1,0.36,1). */
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
      });
      for (const el of targets) snap.addElement(el, { align: ["start"] });
    };

    const teardown = () => {
      snap?.destroy();
      snap = null;
    };

    /* The record (section 1) must never feel the pull: while the
       reader is anywhere inside it, snapping is fully disarmed, so
       filling the form near its bottom edge cannot tug the page. The
       gate sits just above the Open Week; hysteresis stops build and
       teardown from churning at the boundary. */
    const mq = window.matchMedia(DESKTOP);
    let gateY = Infinity;

    const measureGate = () => {
      const ow = document.getElementById("open-week");
      gateY = ow
        ? ow.getBoundingClientRect().top +
          window.scrollY -
          window.innerHeight * 0.55
        : Infinity;
    };

    const sync = () => {
      if (!mq.matches) {
        teardown();
        return;
      }
      if (window.scrollY > gateY) build();
      else if (window.scrollY <= gateY - 80) teardown();
    };

    measureGate();
    sync();
    const onScroll = () => sync();
    const onResize = () => {
      measureGate();
      sync();
    };
    lenis.on("scroll", onScroll);
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", sync);

    return () => {
      lenis.off("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", sync);
      teardown();
    };
  }, [lenis]);

  return null;
}
