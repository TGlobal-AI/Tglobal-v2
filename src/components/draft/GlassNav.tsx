"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LayoutGroup, motion } from "framer-motion";
import { BriefcaseBusiness, House, Newspaper, Route, Send } from "lucide-react";

import LogoMark from "@/components/primitives/LogoMark";
import { cn } from "@/lib/cn";

const LINKS = [
  { label: "Problem", href: "#problem" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Work", href: "/work" },
  { label: "Process", href: "/process" },
  { label: "About Us", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact Us", href: "#book-a-call" },
] as const;

const TABS = [
  { label: "Home", href: "#top", Icon: House },
  { label: "Work", href: "/work", Icon: BriefcaseBusiness },
  { label: "Process", href: "/process", Icon: Route },
  { label: "Blog", href: "/blog", Icon: Newspaper },
  { label: "Contact", href: "#book-a-call", Icon: Send },
] as const;

/**
 * Floating Liquid Glass navigation.
 * Desktop: a capsule that tightens when you scroll (iOS tab-bar
 * minimise) with a glass "drop" that slides to the hovered link.
 * Phones: a bottom tab bar, the way iOS puts navigation in reach.
 */
export default function GlassNav() {
  const [compact, setCompact] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
        {/* No framer "layout" here: its scale transforms smear the glass
            and its shadow on iOS Safari, leaving a ghost pill under the bar. */}
        <nav
          aria-label="Main"
          className={cn(
            "gl pointer-events-auto flex items-center rounded-full transition-[padding,gap] duration-300",
            "shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.95),inset_0_0_16px_rgba(255,255,255,0.25),0_10px_30px_-14px_rgba(14,10,30,0.22)]",
            compact ? "gap-2 py-1.5 pl-3 pr-1.5" : "gap-4 py-2 pl-5 pr-2",
          )}
        >
          <Link href="#top" aria-label="TGlobal home" className="shrink-0 text-foreground">
            <LogoMark size={compact ? 28 : 34} />
          </Link>

          <LayoutGroup>
            <ul className="hidden items-center lg:flex" onMouseLeave={() => setHover(null)}>
              {LINKS.map((l) => (
                <li key={l.label} className="relative">
                  {hover === l.label && (
                    <motion.span
                      layoutId="nav-drop"
                      className="absolute inset-0 rounded-full bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_4px_14px_-6px_rgba(75,40,255,0.45)]"
                      transition={{ type: "spring", stiffness: 500, damping: 34 }}
                    />
                  )}
                  <Link
                    href={l.href}
                    onMouseEnter={() => setHover(l.label)}
                    onFocus={() => setHover(l.label)}
                    className="relative block rounded-full px-3.5 py-2 text-[16px] text-foreground/85 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </LayoutGroup>

          <Link
            href="#book-a-call"
            className={cn(
              "gl-tint gl-press hidden items-center rounded-full font-medium sm:inline-flex",
              compact ? "h-10 px-4 text-[15px]" : "h-11 px-5 text-[16px]",
            )}
          >
            Start Building
          </Link>
        </nav>
      </header>

      {/* Phone tab bar */}
      <nav
        aria-label="Sections"
        className="gl fixed bottom-4 left-3 right-[84px] z-50 flex items-center justify-around rounded-full px-1.5 py-1.5 sm:hidden"
      >
        {TABS.map(({ label, href, Icon }) => (
          <Link
            key={label}
            href={href}
            className="gl-press flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium text-foreground/75 active:bg-white/60"
          >
            <Icon aria-hidden className="h-5 w-5" strokeWidth={1.8} />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
