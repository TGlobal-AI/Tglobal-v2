"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { MeshGradient } from "@paper-design/shaders-react";

/* MeshGradient that only exists while it is on screen.
   ─────────────────────────────────────────────────────────────
   `speed={0}` was being used to "pause" off-screen shaders, but it
   only freezes shader TIME — the WebGL loop keeps painting a full
   viewport every frame. With three of these alive at once, /about
   measured 217ms frames (≈5 fps, worst frame 6.7s) on a machine
   without GPU acceleration, and a page stuttering that badly cannot
   respond to anything: clicking a footer link did nothing for ten
   seconds, which is what the client reported as broken links.

   Unmounting is the only way to stop a third-party rAF loop, so
   that is what this does. Off-screen it renders a flat panel of the
   shader's own first colour: invisible by definition (it is out of
   view), and the right ground tone for the instant it re-enters
   before the first shader frame lands.

   rootMargin gives the shader a screen of warning either side, so
   it is already running by the time it scrolls into view. */

type Props = ComponentProps<typeof MeshGradient> & {
  /** How early to wake the shader. One viewport by default. */
  readonly rootMargin?: string;
};

export default function ViewportMeshGradient({
  rootMargin = "100% 0px",
  ...props
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    /* Observe the SECTION, not the canvas. These shaders live inside
       ScrollTrigger-pinned stages that stay parked at the top of the
       viewport long after their section has scrolled by, so the
       canvas rect always looks "in view" — three full-screen WebGL
       surfaces stayed composited on /about at every scroll position
       (measured: 2fps at the footer, 60fps with them gone). The
       section's own rect is the honest signal. */
    const target = el.closest("section") ?? el;
    const io = new IntersectionObserver(
      ([entry]) => setInView(!!entry?.isIntersecting),
      { rootMargin },
    );
    io.observe(target);
    return () => io.disconnect();
  }, [rootMargin]);

  const colors = props.colors as readonly string[] | undefined;

  return (
    <div
      ref={hostRef}
      style={{
        width: "100%",
        height: "100%",
        background: inView ? undefined : colors?.[0],
      }}
    >
      {inView ? <MeshGradient {...props} /> : null}
    </div>
  );
}
