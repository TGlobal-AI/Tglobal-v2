"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Car,
  Clapperboard,
  HardHat,
  HeartPulse,
  Landmark,
  Leaf,
  Lightbulb,
  ShoppingBag,
  Store,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/cn";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

const APPS: readonly { name: string; short: string; blurb: string; Icon: LucideIcon; c: [string, string] }[] = [
  { name: "Workforce Management", short: "Workforce", blurb: "Manage employees, attendance, productivity and operational workflows through centralized platforms.", Icon: Users, c: ["#7a5cf0", "#4b28ff"] },
  { name: "Transportation & Mobility", short: "Mobility", blurb: "Ride-booking platforms, fleet systems, driver management apps and mobility ecosystems.", Icon: Car, c: ["#4b7dd0", "#2a5bb8"] },
  { name: "Logistics & Shipment", short: "Logistics", blurb: "Shipment visibility, route management, operational coordination and logistics workflows.", Icon: Truck, c: ["#d8893e", "#c0602a"] },
  { name: "Real Estate", short: "Real Estate", blurb: "CRM systems, inventory platforms, sales automation and operational dashboards.", Icon: Building2, c: ["#2a9097", "#1b6e74"] },
  { name: "Retail & Inventory", short: "Retail", blurb: "Manage stock, inventory, sales operations, accounting and business reporting.", Icon: ShoppingBag, c: ["#e26a78", "#c8405a"] },
  { name: "Healthcare", short: "Healthcare", blurb: "Digital healthcare platforms, appointment systems and patient engagement tools.", Icon: HeartPulse, c: ["#fc5038", "#e0302a"] },
  { name: "Entertainment & Streaming", short: "Streaming", blurb: "Video streaming platforms, content management and user engagement ecosystems.", Icon: Clapperboard, c: ["#a75ac4", "#7d3aa0"] },
  { name: "Smart Home & IoT", short: "Smart Home", blurb: "Automation systems, connected device management and smart control solutions.", Icon: Lightbulb, c: ["#f2b33d", "#dc8a12"] },
  { name: "ClimateTech & Sustainability", short: "ClimateTech", blurb: "Platforms supporting environmental initiatives, engagement and impact tracking.", Icon: Leaf, c: ["#3fa56f", "#00a656"] },
  { name: "Construction & Infrastructure", short: "Construction", blurb: "Operational systems for workforce coordination, project execution and field visibility.", Icon: HardHat, c: ["#8a8f9c", "#5b6070"] },
  { name: "Fintech", short: "Fintech", blurb: "Secure transaction systems, financial management and peer-to-peer exchange solutions.", Icon: Landmark, c: ["#0e0a1e", "#3a2f6b"] },
  { name: "Service Marketplaces", short: "Marketplaces", blurb: "Connecting providers and customers through scalable booking and management platforms.", Icon: Store, c: ["#bd70f6", "#8b4fe0"] },
];

export default function CapabilitiesGlass() {
  const [sel, setSel] = useState(0);
  const app = APPS[sel]!;

  return (
    <section id="capabilities" className="relative z-10 mx-auto w-full max-w-[1320px] scroll-mt-28 px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
        Our Capabilities
      </p>
      <p className="mt-3 text-[clamp(17px,1.4vw,20px)] text-foreground/65">We don&apos;t wire six tools together.</p>
      <h2 className="mt-1 text-[clamp(38px,5.4vw,76px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
        Our nervous system<span className="text-primary">.</span>
      </h2>

      <div className="mt-10 grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* home screen */}
        <div className="gm rounded-[40px] p-5 sm:p-8">
          <ul className="grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-6" aria-label="Fields we build for">
            {APPS.map((a, i) => (
              <li key={a.name}>
                <button
                  type="button"
                  onClick={() => setSel(i)}
                  onMouseEnter={() => setSel(i)}
                  aria-pressed={i === sel}
                  className="group flex w-full flex-col items-center gap-2 focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "gl-press relative grid aspect-square w-full max-w-[72px] place-items-center rounded-[22%] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),inset_0_-3px_8px_rgba(0,0,0,0.18),0_12px_22px_-12px_rgba(14,10,30,0.55)] group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2",
                      i === sel && "scale-105 ring-2 ring-white ring-offset-2 ring-offset-transparent",
                    )}
                    style={{ background: `linear-gradient(160deg, ${a.c[0]}, ${a.c[1]})` }}
                  >
                    {/* glass sheen across the top half of the icon */}
                    <span aria-hidden className="absolute inset-x-[8%] top-[6%] h-[44%] rounded-[40%] bg-gradient-to-b from-white/45 to-white/0" />
                    <a.Icon aria-hidden className="relative h-[42%] w-[42%]" strokeWidth={1.9} />
                  </span>
                  <span className="max-w-full truncate text-[12px] font-medium text-foreground/80 sm:text-[13px]">{a.short}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* detail card */}
        <div className="relative lg:sticky lg:top-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={app.name}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="gm gm-thick rounded-[32px] p-7"
              aria-live="polite"
            >
              <span
                className="grid h-16 w-16 place-items-center rounded-[22%] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_14px_26px_-14px_rgba(14,10,30,0.6)]"
                style={{ background: `linear-gradient(160deg, ${app.c[0]}, ${app.c[1]})` }}
              >
                <app.Icon aria-hidden className="h-7 w-7" strokeWidth={1.9} />
              </span>
              <p className="mt-5 text-[12px] font-medium uppercase tracking-[0.16em] text-foreground/50" style={MONO}>
                {String(sel + 1).padStart(2, "0")} / 12
              </p>
              <h3 className="mt-1 text-[clamp(24px,2.4vw,32px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                {app.name}
              </h3>
              <p className="mt-3 text-[16px] leading-relaxed text-foreground/70">{app.blurb}</p>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
