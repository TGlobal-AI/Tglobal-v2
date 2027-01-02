"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

import { FAQ_ITEMS } from "@/components/faq-data";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;
const SERIF = { fontFamily: "var(--font-instrument-serif), serif" } as const;

/* FAQ as an iOS Settings "inset grouped" list: one frosted group,
   hairline separators, a chevron that turns as the row opens. */
export default function FaqGlass() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative z-10 mx-auto grid w-full max-w-[1320px] scroll-mt-28 gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
      <div>
        <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
          Frequently Asked
        </p>
        <h2 className="mt-3 text-[clamp(36px,4.6vw,64px)] font-medium leading-[1] tracking-[-0.04em] text-foreground">
          Questions buyers ask{" "}
          <em className="not-italic">
            <span className="italic text-primary" style={SERIF}>
              before a call.
            </span>
          </em>
        </h2>
      </div>

      <ul className="gm gm-thick overflow-hidden rounded-[28px]">
        {FAQ_ITEMS.map((f, i) => {
          const isOpen = open === i;
          return (
            <li key={f.question} className="border-b border-foreground/[0.08] last:border-b-0">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/50 focus-visible:bg-white/60 focus-visible:outline-none sm:px-6 sm:py-5"
              >
                <span className="flex-1 text-[16.5px] font-medium leading-snug text-foreground sm:text-[17.5px]">{f.question}</span>
                <ChevronRight
                  aria-hidden
                  className={`h-5 w-5 shrink-0 text-foreground/40 transition-transform duration-300 ${isOpen ? "rotate-90 text-primary" : ""}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-a-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 34 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-[15.5px] leading-relaxed text-foreground/70 sm:px-6 sm:pb-6">{f.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
