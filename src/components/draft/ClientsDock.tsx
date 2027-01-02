"use client";

import { motion, useReducedMotion } from "framer-motion";

/* Clients as two rows of big raised glass tiles gliding in opposite
   directions on a slightly tipped stage. Pauses on hover; on reduced
   motion it becomes a still grid. Logos come from /brands/trim: the
   originals trimmed of their big transparent margins. */
const BRANDS = [
  { name: "Skyline Elevators", src: "/brands/trim/skyline.webp" },
  { name: "MedCollect", src: "/brands/trim/medcollect.webp", dim: true },
  { name: "Odd Pieces", src: "/brands/trim/odd-pieces.webp", dim: true },
  { name: "RedPocket Mobile", src: "/brands/trim/red-pocket.webp", dim: true },
  { name: "Dell Technologies", src: "/brands/trim/dell.webp", dim: true },
  { name: "Aliste Technologies", src: "/brands/trim/aliste.webp" },
  { name: "Jumbl", src: "/brands/trim/jumbl.webp" },
  { name: "JIJIBAI", src: "/brands/trim/jijibai.webp" },
  { name: "Turpai", src: "/brands/trim/turpai.webp" },
  { name: "Radhey Fashions", src: "/brands/trim/radhe-fashion.webp" },
  { name: "AST (All Stop Trading)", src: "/brands/trim/ast.webp" },
  { name: "Ackermans", src: "/brands/trim/ackermans.webp" },
  { name: "Foot Locker", src: "/brands/trim/foot-locker.webp" },
  { name: "PUMA", src: "/brands/trim/puma.webp" },
] as const;

type Brand = (typeof BRANDS)[number];

const ROW_A = BRANDS.slice(0, 7);
const ROW_B = BRANDS.slice(7);

function LogoTile({ b, hidden = false }: { b: Brand; hidden?: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      className="gw-tile group relative mx-2.5 grid h-[96px] w-[190px] shrink-0 place-items-center overflow-hidden rounded-[26px] transition-transform duration-300 hover:-translate-y-1.5 hover:scale-[1.04] sm:mx-3 sm:h-[120px] sm:w-[240px]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={b.src}
        alt={hidden ? "" : b.name}
        loading="lazy"
        className={`max-h-[52%] max-w-[76%] object-contain ${"dim" in b ? "[filter:brightness(0.35)_contrast(1.4)]" : ""}`}
      />
      <span aria-hidden className="pointer-events-none absolute inset-x-3 top-1 h-1/3 rounded-[20px] bg-gradient-to-b from-white/80 to-white/0" />
    </li>
  );
}

function Row({ items, reverse, dur }: { items: readonly Brand[]; reverse?: boolean; dur: string }) {
  return (
    <div className="gw-marquee overflow-hidden py-4">
      <ul
        aria-label="Selected clients"
        className={`gw-marquee-track ${reverse ? "is-reverse" : ""}`}
        style={{ ["--dur" as string]: dur }}
      >
        {items.map((b) => (
          <LogoTile key={b.name} b={b} />
        ))}
        {/* second copy for a seamless loop */}
        {items.map((b) => (
          <LogoTile key={`${b.name}-copy`} b={b} hidden />
        ))}
      </ul>
    </div>
  );
}

export default function ClientsDock() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="clients-h" className="relative z-10 w-full py-16 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <p className="text-center text-[15px] font-semibold text-primary">Our work</p>
        <h2
          id="clients-h"
          className="mt-3 text-center text-[clamp(34px,4.6vw,64px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground"
        >
          A few satisfied clients
        </h2>
      </div>

      {reduce ? (
        <ul aria-label="Selected clients" className="mx-auto mt-12 flex max-w-[1320px] flex-wrap justify-center gap-y-5 px-5">
          {BRANDS.map((b) => (
            <LogoTile key={b.name} b={b} />
          ))}
        </ul>
      ) : (
        <motion.div
          className="mt-12 [perspective:1400px]"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="[transform:rotateX(14deg)] [transform-style:preserve-3d]">
            <Row items={ROW_A} dur="46s" />
            <Row items={ROW_B} dur="52s" reverse />
          </div>
        </motion.div>
      )}
    </section>
  );
}
