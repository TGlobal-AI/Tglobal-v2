"use client";

import { useSyncExternalStore } from "react";

/* The booking modal's open/closed signal.
   ─────────────────────────────────────────────────────────────
   A module store rather than context: the triggers are every
   primary CTA on the site (navbar, hero, section closers, footer),
   most of which are server-rendered links. A global store lets one
   listener intercept them all without turning half the site into
   client components or prop-drilling a setter. */

/** Links that open the modal instead of navigating. Shared with
    RouteProgress so the two document listeners can never fight.

    `#book-a-call` is the canonical trigger every CTA now uses. The
    two legacy entries are kept deliberately: nothing links to them
    any more, but if a stray or cached link ever points at either, it
    opens the modal rather than reaching the retired contact page. */
export const BOOKING_HREFS = [
  "#book-a-call",
  "/#book-a-call",
  "/contact-us",
  "#talk-to-us",
  "/#talk-to-us",
];

type Listener = (open: boolean) => void;

let open = false;
const listeners = new Set<Listener>();

/** The element that opened the modal; focus returns here on close. */
let opener: HTMLElement | null = null;

export function openBookingModal(from?: HTMLElement | null): void {
  opener = from ?? null;
  if (open) return;
  open = true;
  for (const l of listeners) l(true);
}

export function closeBookingModal(): void {
  if (!open) return;
  open = false;
  for (const l of listeners) l(false);
  /* Returning focus is a WCAG requirement, and the reference
     implementation skips it. Deferred a frame so the panel is gone
     before focus lands. */
  const target = opener;
  opener = null;
  if (target) requestAnimationFrame(() => target.focus?.());
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useBookingModalOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}
