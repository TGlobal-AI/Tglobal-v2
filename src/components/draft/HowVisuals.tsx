"use client";

import { motion, type Variants } from "framer-motion";
import { Check, Cpu, Rocket, Sparkles, UserRound } from "lucide-react";

/* Three small app screens that show what each "How it works" step
   does, instead of abstract drawings. Motion plays once when the card
   scrolls into view; MotionConfig in HowGlass honours reduced motion. */

const rise: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }),
};

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      className="flex h-full w-full flex-col justify-center gap-2.5"
    >
      {children}
    </motion.div>
  );
}

function Row({ i, label, done = true }: { i: number; label: string; done?: boolean }) {
  return (
    <motion.div
      custom={i}
      variants={rise}
      className="flex items-center gap-2.5 rounded-[14px] bg-white/85 px-3 py-2.5 shadow-[0_6px_16px_-12px_rgba(14,10,30,0.4)]"
    >
      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${done ? "bg-[#00a656] text-white" : "border-2 border-primary/30"}`}
      >
        {done && <Check aria-hidden className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="text-[13.5px] font-medium text-foreground/85">{label}</span>
    </motion.div>
  );
}

/* 1 · You describe it, it comes back as a blueprint */
export function IdeaVisual() {
  return (
    <Screen>
      <motion.p
        custom={0}
        variants={rise}
        className="ml-auto max-w-[85%] rounded-[18px] rounded-br-[6px] bg-primary px-3.5 py-2.5 text-[13.5px] leading-snug text-white shadow-[0_10px_22px_-14px_rgba(75,40,255,0.8)]"
      >
        Here&apos;s what we want to build: the features, the workflows, who uses it.
      </motion.p>
      <motion.div custom={1} variants={rise} className="flex items-center gap-1.5 pl-1 text-[12px] font-semibold text-primary">
        <Sparkles aria-hidden className="h-3.5 w-3.5" />
        Product blueprint
      </motion.div>
      <Row i={2} label="Features" />
      <Row i={3} label="Workflows" />
    </Screen>
  );
}

/* 2 · Engineers and AI build it together */
export function BuildVisual() {
  return (
    <Screen>
      <motion.div custom={0} variants={rise} className="flex items-center gap-2 pl-1">
        <span className="flex -space-x-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0e0a1e] text-white ring-2 ring-white">
            <UserRound aria-hidden className="h-3.5 w-3.5" />
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-white ring-2 ring-white">
            <Cpu aria-hidden className="h-3.5 w-3.5" />
          </span>
        </span>
        <span className="text-[12px] font-semibold text-foreground/70">Team + AI, one continuous flow</span>
      </motion.div>
      <Row i={1} label="Architecture" />
      <Row i={2} label="Code" />
      <motion.div
        custom={3}
        variants={rise}
        className="rounded-[14px] bg-white/85 px-3 py-2.5 shadow-[0_6px_16px_-12px_rgba(14,10,30,0.4)]"
      >
        <div className="flex items-center justify-between text-[13.5px] font-medium text-foreground/85">
          Core logic
          <span className="text-[11px] font-semibold text-primary">Building</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary/15">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: "8%" }}
            whileInView={{ width: "82%" }}
            viewport={{ once: true }}
            transition={{ delay: 0.9, duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </motion.div>
    </Screen>
  );
}

/* 3 · It ships, then keeps getting better */
export function LaunchVisual() {
  const updates = ["Launched", "Improved", "Scaled"];
  return (
    <Screen>
      <motion.div
        custom={0}
        variants={rise}
        className="flex items-center justify-between rounded-[16px] bg-[#0e0a1e] px-3.5 py-3 text-white shadow-[0_12px_24px_-14px_rgba(14,10,30,0.7)]"
      >
        <span className="flex items-center gap-2 text-[13.5px] font-medium">
          <Rocket aria-hidden className="h-4 w-4" />
          Your product
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-semibold text-[#5fd39a]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#5fd39a] opacity-60 motion-reduce:animate-none" />
            <span className="relative h-2 w-2 rounded-full bg-[#5fd39a]" />
          </span>
          Live
        </span>
      </motion.div>
      <ol className="relative ml-3 border-l-2 border-primary/20 pl-4">
        {updates.map((u, i) => (
          <motion.li key={u} custom={i + 1} variants={rise} className="relative py-1.5">
            <span className="absolute -left-[23px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-primary ring-4 ring-white/80" />
            <span className="text-[13.5px] font-medium text-foreground/85">{u}</span>
          </motion.li>
        ))}
      </ol>
    </Screen>
  );
}
