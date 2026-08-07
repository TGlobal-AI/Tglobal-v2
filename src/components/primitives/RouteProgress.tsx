"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { BOOKING_HREFS } from "@/lib/bookingModal";
import { isNavigating, setNavigating, useNavigating } from "@/lib/navSignal";

/* Cross-route navigation: hand it to the browser, and show a bar.
   ─────────────────────────────────────────────────────────────
   Measured 2026-08-05 on the production build: Next's client-side
   transition took 5–13s to commit from animation-heavy pages
   (/about worst at 12–13s) because every shader and canvas field
   keeps painting while React tries to render the whole destination
   tree in JS. A real browser navigation to the identical URL takes
   ~450ms: the browser unloads the old page (killing every rAF at
   once) and streams HTML that is already pre-rendered. Footer and
   navbar links were the symptom the client reported as "not
   working" — nothing happened for ten seconds.

   So cross-route links are handed to the browser deliberately.
   Every page here is static with no cross-route client state, so
   SPA routing bought nothing and cost seconds. The trade: the
   route-level opacity crossfade no longer plays between pages.

   Same-page hashes are untouched (PinAwareAnchorScroll owns those),
   as are new-tab, modified, download and external clicks. */

const SAFETY_MS = 6000;

export default function RouteProgress() {
  const pathname = usePathname();
  const navigating = useNavigating();

  /* Any pathname change means the destination committed. */
  useEffect(() => {
    setNavigating(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const link = (e.target as HTMLElement | null)?.closest?.("a[href]") as
        | HTMLAnchorElement
        | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) {
        return;
      }

      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      /* Booking links belong to the modal, never to navigation. */
      if (BOOKING_HREFS.includes(href) && link.dataset.noBookingModal === undefined) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      /* External, or an in-page hash on the current route: neither is
         a route transition, so the heavy layers keep running. */
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      /* Raise the bar, then let the browser do the navigation. */
      setNavigating(true);
      e.preventDefault();
      window.location.assign(url.href);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  /* Backstop: never leave the site parked if a navigation is
     aborted (back button mid-flight, blocked route, etc.). */
  useEffect(() => {
    if (!navigating) return;
    const t = window.setTimeout(() => {
      if (isNavigating()) setNavigating(false);
    }, SAFETY_MS);
    return () => window.clearTimeout(t);
  }, [navigating]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
      style={{
        opacity: navigating ? 1 : 0,
        transition: "opacity 160ms linear",
      }}
    >
      <div
        className="h-full w-full origin-left bg-primary"
        style={{
          animation: navigating
            ? "route-progress 1.6s cubic-bezier(0.22,1,0.36,1) forwards"
            : "none",
        }}
      />
    </div>
  );
}
