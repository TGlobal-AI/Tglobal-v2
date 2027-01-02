"use client";

import { useEffect } from "react";

/* Displacement maps for the refraction filters. Red drives the x shift
   and green the y shift; 128 means "no shift". Each map is drawn as a
   separate single-channel gradient and the two are added together. */
const svg = (body: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' preserveAspectRatio='none'>${body}</svg>`,
  )}`;

/* Lens: a straight ramp across the bubble; each pixel samples a point
   nearer the centre, which magnifies what sits underneath. The map must
   be drawn at the lens's exact pixel size: percentages don't resolve
   against the element inside backdrop-filter. */
export const LENS_SIZE = 150;
const LENS_X = svg(
  `<defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='rgb(255,0,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/>`,
);
const LENS_Y = svg(
  `<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='rgb(0,255,0)'/><stop offset='1' stop-color='rgb(0,0,0)'/></linearGradient></defs><rect width='100' height='100' fill='url(#g)'/>`,
);

function MapImages({ x, y, size }: { x: string; y: string; size: number }) {
  return (
    <>
      <feImage href={x} x="0" y="0" width={size} height={size} preserveAspectRatio="none" result="mx" />
      <feImage href={y} x="0" y="0" width={size} height={size} preserveAspectRatio="none" result="my" />
      <feComposite in="mx" in2="my" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="map" />
    </>
  );
}

const keep = {
  r: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  g: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  b: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
};

/**
 * Mounts the lens filter, turns true refraction on in Chromium (the
 * only engine that renders url() inside backdrop-filter; others keep a
 * clear glass bubble), and moves the specular highlight on glass
 * surfaces with the pointer.
 */
export default function GlassDefs() {
  useEffect(() => {
    const html = document.documentElement;
    const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } })
      .userAgentData?.brands;
    const chromium = !!brands?.some((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
    const reduceTransparency = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
    if (chromium && !reduceTransparency) html.classList.add("gl-refract");

    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = (e.target as Element | null)?.closest?.(".gl, .gl-tint, .gm") as HTMLElement | null;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100 - 30}%`);
      });
    };
    if (fine && !reduceMotion) document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      html.classList.remove("gl-refract");
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter id="gl-lens" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <MapImages x={LENS_X} y={LENS_Y} size={LENS_SIZE} />
          {/* three passes, one per colour channel, for the rainbow fringe */}
          <feDisplacementMap in="SourceGraphic" in2="map" scale="46" xChannelSelector="R" yChannelSelector="G" result="d1" />
          <feColorMatrix in="d1" type="matrix" values={keep.r} result="r" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="48" xChannelSelector="R" yChannelSelector="G" result="d2" />
          <feColorMatrix in="d2" type="matrix" values={keep.g} result="g" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale="50" xChannelSelector="R" yChannelSelector="G" result="d3" />
          <feColorMatrix in="d3" type="matrix" values={keep.b} result="b" />
          <feBlend in="r" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b" mode="screen" />
        </filter>
      </defs>
    </svg>
  );
}
