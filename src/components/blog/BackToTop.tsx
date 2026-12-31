"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

/* Floating "back to top" button on long posts. Appears after the reader
 * has scrolled past the cover; smooth scroll unless reduced motion. */
export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className={`fixed bottom-24 right-6 z-40 sm:bottom-[6.5rem] sm:right-7 grid h-12 w-12 place-items-center rounded-full bg-foreground text-white shadow-[0_16px_40px_-12px_rgba(14,10,30,0.5)] transition-[opacity,transform] duration-300 hover:bg-primary focus-ring ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp aria-hidden className="h-5 w-5" />
    </button>
  );
}
