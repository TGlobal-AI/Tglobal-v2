"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp } from "lucide-react";

import LogoMark from "@/components/primitives/LogoMark";

/* Draft footer: a thick slab of blue-tinted glass with a raised edge,
   the hero's lined texture inside, and 3D orbs for the actions. It tips
   up into place as it scrolls in. Same links and tagline as the live
   footer, pointing at this page's sections. */
const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "#top" },
      { label: "Problem", href: "#problem" },
      { label: "How it works", href: "#how" },
      { label: "Capabilities", href: "#capabilities" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Work", href: "/work" },
      { label: "Process", href: "/process" },
      { label: "About us", href: "/about" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", href: "#faq" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Contact us", href: "#book-a-call" },
    ],
  },
] as const;

/* lucide no longer ships brand marks, so these two are drawn here */
function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function Linkedin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <rect x="3" y="9" width="4" height="12" rx="1" />
      <circle cx="5" cy="4.8" r="2.2" />
      <path d="M10 9h3.8v1.8C14.5 9.6 16 8.7 17.8 8.7 20.6 8.7 21 10.9 21 13.5V21h-4v-6.6c0-1.5-.1-3-1.9-3-1.9 0-2.2 1.4-2.2 2.9V21H10V9Z" />
    </svg>
  );
}

const SOCIAL = [
  { label: "Instagram", href: "https://www.instagram.com/tglobal_ai", Icon: Instagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/tglobal-digital/", Icon: Linkedin },
] as const;

const ORB =
  "grid place-items-center rounded-full bg-[linear-gradient(160deg,#a08cff,#4b28ff)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6),inset_0_-2px_4px_rgba(30,8,140,0.35),0_6px_14px_-6px_rgba(75,40,255,0.9)]";

export default function GlassFooter() {
  const reduce = useReducedMotion();

  return (
    <footer className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-14 sm:px-8 [perspective:1600px]">
      <motion.div
        initial={reduce ? false : { rotateX: 16, y: 50, opacity: 0.4 }}
        whileInView={{ rotateX: 0, y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ type: "spring", stiffness: 70, damping: 16 }}
        style={{ transformOrigin: "50% 100%" }}
        className="gw-slab relative isolate overflow-hidden rounded-[40px] px-7 pb-8 pt-10 sm:px-10 sm:pt-12"
      >
        {/* blue glass: glows, dot grid and reeded lines */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#5b8cff] opacity-30 blur-[80px]" />
          <div className="absolute -bottom-32 left-1/3 h-80 w-96 rounded-full bg-[#8b6bff] opacity-25 blur-[90px]" />
          <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-[#7ab8ff] opacity-30 blur-[80px]" />
          <div className="gw-hero-dots opacity-80" />
          <div className="gw-hero-reeds is-blue" />
        </div>

        {/* top: brand + call to action */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="#top"
              aria-label="TGlobal home"
              className="grid h-16 w-16 shrink-0 place-items-center rounded-[20px] bg-white text-foreground shadow-[inset_0_-3px_6px_rgba(75,40,255,0.08),0_5px_0_rgba(170,160,235,0.55),0_18px_30px_-14px_rgba(20,10,70,0.5)] transition-transform duration-300 hover:-translate-y-1"
            >
              <LogoMark size={30} showWord={false} />
            </Link>
            <div>
              <LogoMark size={28} className="text-foreground [&>svg]:hidden" />
              <p className="mt-1.5 max-w-[34ch] text-[15px] leading-snug text-foreground/65">
                AI-native engineering. Outcomes per sprint, not hours per week.
              </p>
            </div>
          </div>
          <Link href="#book-a-call" className="btn-3d h-[56px] gap-3 self-start pl-6 pr-2 text-[16px] lg:self-auto">
            <span>Book a call with us</span>
            <span className="btn-orb grid h-10 w-10 place-items-center rounded-full bg-white text-primary shadow-[inset_0_-2px_4px_rgba(75,40,255,0.18),0_4px_10px_-4px_rgba(20,6,90,0.6)]">
              <ArrowRight aria-hidden className="h-5 w-5" />
            </span>
          </Link>
        </div>

        {/* links, set on an inner glass shelf */}
        <div className="mt-10 grid grid-cols-2 gap-8 rounded-[28px] bg-white/55 p-6 shadow-[inset_0_1px_0_#fff,inset_0_0_0_1px_rgba(255,255,255,0.7),0_14px_30px_-22px_rgba(20,10,70,0.45)] backdrop-blur-md sm:grid-cols-4 sm:p-8">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-[13px] font-semibold text-foreground">{col.title}</p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="inline-block text-[14.5px] text-foreground/65 transition duration-200 hover:translate-x-0.5 hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <p className="text-[13px] font-semibold text-foreground">Follow</p>
            <div className="mt-3 flex gap-3">
              {SOCIAL.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={`${ORB} h-12 w-12 transition-transform duration-300 hover:-translate-y-1 hover:scale-105`}
                >
                  <Icon aria-hidden className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* bottom row */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13px] text-foreground/55">
            Copyright © {new Date().getFullYear()} TGlobal. All rights reserved.
          </p>
          <Link href="#top" className="btn-glass3d h-11 gap-2.5 pl-1.5 pr-5 text-[14px]">
            <span className={`btn-orb ${ORB} h-8 w-8`}>
              <ArrowUp aria-hidden className="h-4 w-4" />
            </span>
            <span>Back to top</span>
          </Link>
        </div>
      </motion.div>
    </footer>
  );
}
