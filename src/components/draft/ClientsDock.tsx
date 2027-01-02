"use client";

import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

const BRANDS = [
  { name: "Skyline Elevators", src: "/brands/skyline.webp" },
  { name: "MedCollect", src: "/brands/medcollect.webp" },
  { name: "Odd Pieces", src: "/brands/odd-pieces.webp" },
  { name: "RedPocket Mobile", src: "/brands/red-pocket.webp" },
  { name: "Dell Technologies", src: "/brands/dell.webp" },
  { name: "Aliste Technologies", src: "/brands/aliste.webp" },
  { name: "Jumbl", src: "/brands/jumbl.webp" },
  { name: "JIJIBAI", src: "/brands/jijibai.webp" },
  { name: "Turpai", src: "/brands/turpai.webp" },
  { name: "Radhey Fashions", src: "/brands/radhe-fashion.webp" },
  { name: "AST (All Stop Trading)", src: "/brands/ast.webp" },
  { name: "Ackermans", src: "/brands/ackermans.webp" },
  { name: "Foot Locker", src: "/brands/foot-locker.webp" },
  { name: "PUMA", src: "/brands/puma.webp" },
] as const;

const BASE = 64;
const PEAK = 104;

function Tile({ mouseX, name, src, still }: { mouseX: MotionValue<number>; name: string; src: string; still: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const dist = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const target = useTransform(dist, [-180, 0, 180], [BASE, PEAK, BASE], { clamp: true });
  const size = useSpring(target, { stiffness: 380, damping: 26, mass: 0.2 });

  return (
    <motion.li
      ref={ref}
      style={still ? { width: BASE, height: BASE } : { width: size, height: size }}
      className="group relative shrink-0"
    >
      <span className="block h-full w-full overflow-hidden rounded-[24%] bg-white shadow-[inset_0_1px_0_#fff,0_10px_20px_-12px_rgba(14,10,30,0.5)] ring-1 ring-black/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} className="h-full w-full object-contain p-[12%]" loading="lazy" />
      </span>
      {/* label bubble, like the Dock's */}
      <span className="gl pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[12px] font-medium text-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:block">
        {name}
      </span>
    </motion.li>
  );
}

export default function ClientsDock() {
  const mouseX = useMotionValue(Infinity);
  const reduce = !!useReducedMotion();

  return (
    <section aria-labelledby="clients-h" className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-center text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
        Our Work
      </p>
      <h2 id="clients-h" className="mt-3 text-center text-[clamp(34px,4.6vw,64px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
        A few satisfied clients
      </h2>

      <div className="mt-14 flex justify-center">
        <div className="gw-scroll-snap max-w-full overflow-x-auto pt-14">
          <ul
            aria-label="Selected clients"
            onMouseMove={(e) => mouseX.set(e.clientX)}
            onMouseLeave={() => mouseX.set(Infinity)}
            className="gl mx-auto flex h-[92px] w-max items-end gap-3 rounded-[30px] px-4 pb-3.5"
          >
            {BRANDS.map((b) => (
              <Tile key={b.name} mouseX={mouseX} name={b.name} src={b.src} still={reduce} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
