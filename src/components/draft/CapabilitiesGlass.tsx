"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";


import { cn } from "@/lib/cn";
import { IndustryIcon, type IndustryGlyph } from "./IndustryIcons";


const APPS: readonly { name: string; short: string; blurb: string; glyph: IndustryGlyph; c: readonly [string, string] }[] = [
  { name: "Workforce Management", short: "Workforce", blurb: "Manage employees, attendance, productivity and operational workflows through centralized platforms.", glyph: "workforce", c: ["#8b74ff", "#4b28ff"] },
  { name: "Transportation & Mobility", short: "Mobility", blurb: "Ride-booking platforms, fleet systems, driver management apps and mobility ecosystems.", glyph: "mobility", c: ["#62a4ff", "#2461d6"] },
  { name: "Logistics & Shipment", short: "Logistics", blurb: "Shipment visibility, route management, operational coordination and logistics workflows.", glyph: "logistics", c: ["#ffab52", "#e0641e"] },
  { name: "Real Estate", short: "Real Estate", blurb: "CRM systems, inventory platforms, sales automation and operational dashboards.", glyph: "realEstate", c: ["#3fc6b6", "#12827a"] },
  { name: "Retail & Inventory", short: "Retail", blurb: "Manage stock, inventory, sales operations, accounting and business reporting.", glyph: "retail", c: ["#ff7d96", "#d4365f"] },
  { name: "Healthcare", short: "Healthcare", blurb: "Digital healthcare platforms, appointment systems and patient engagement tools.", glyph: "healthcare", c: ["#ff6f5e", "#de2a2a"] },
  { name: "Entertainment & Streaming", short: "Streaming", blurb: "Video streaming platforms, content management and user engagement ecosystems.", glyph: "streaming", c: ["#c98bff", "#8a30cc"] },
  { name: "Smart Home & IoT", short: "Smart Home", blurb: "Automation systems, connected device management and smart control solutions.", glyph: "smartHome", c: ["#ffd04d", "#ee930b"] },
  { name: "ClimateTech & Sustainability", short: "ClimateTech", blurb: "Platforms supporting environmental initiatives, engagement and impact tracking.", glyph: "climate", c: ["#52d68c", "#0f9156"] },
  { name: "Construction & Infrastructure", short: "Construction", blurb: "Operational systems for workforce coordination, project execution and field visibility.", glyph: "construction", c: ["#aab0be", "#5c6477"] },
  { name: "Fintech", short: "Fintech", blurb: "Secure transaction systems, financial management and peer-to-peer exchange solutions.", glyph: "fintech", c: ["#4c4290", "#140f2e"] },
  { name: "Service Marketplaces", short: "Marketplaces", blurb: "Connecting providers and customers through scalable booking and management platforms.", glyph: "marketplaces", c: ["#ff8bd6", "#cf3c9f"] },
];

export default function CapabilitiesGlass() {
  const [sel, setSel] = useState(0);
  const app = APPS[sel]!;

  return (
    <section id="capabilities" className="relative z-10 mx-auto w-full max-w-[1320px] scroll-mt-28 px-5 py-16 sm:px-8 lg:py-24">
      <p className="text-[15px] font-semibold text-primary">
        Our capabilities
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
                      "gl-press relative w-full max-w-[72px] rounded-[24%] transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:ring-2 group-focus-visible:ring-primary group-focus-visible:ring-offset-2",
                      i === sel && "-translate-y-1 scale-105 ring-[2.5px] ring-white/90 ring-offset-2 ring-offset-transparent",
                    )}
                  >
                    <IndustryIcon glyph={a.glyph} c={a.c} className="w-full" />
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
              <IndustryIcon glyph={app.glyph} c={app.c} className="group w-[72px]" />
              <p className="mt-5 text-[12px] font-medium text-foreground/50">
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
