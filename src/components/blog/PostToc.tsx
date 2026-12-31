"use client";

import { useEffect, useState } from "react";

import type { TocEntry } from "@/lib/blog";

/**
 * PostToc — sticky "On this page" card. The section being read is
 * marked with a violet bar and full ink, tracked with one
 * scroll listener over the post's h2/h3 anchors. Before hydration
 * (and with JS off) it is a plain list of links.
 */
export default function PostToc({ entries }: { entries: readonly TocEntry[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = entries
      .map((e) => document.getElementById(e.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    /* A heading counts as "current" once it passes the upper third of
       the viewport; the last one past that line wins. Recomputed on
       scroll (one rAF per frame) so jumps and fast scrolls stay right. */
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const h of headings) {
        if (h.getBoundingClientRect().top < window.innerHeight * 0.35) current = h.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [entries]);

  return (
    <nav aria-label="On this page" className="rounded-[20px] border border-border/60 bg-white/80 p-5 backdrop-blur">
      <p
        className="text-[11px] font-medium uppercase tracking-[0.18em] text-tertiary"
        style={{ fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" }}
      >
        On this page
      </p>
      <ol className="mt-4 list-none space-y-1 p-0">
        {entries.map((entry) => {
          const isActive = entry.id === active;
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`relative block rounded-lg py-1.5 pl-4 pr-2 text-[13.5px] leading-snug transition-colors duration-300 focus-ring ${isActive ? "bg-soft-lavender/50 text-foreground" : "text-muted hover:text-foreground"}`}
              >
                <span
                  aria-hidden
                  className={`absolute left-1.5 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-primary transition-opacity duration-300 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
                {entry.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
