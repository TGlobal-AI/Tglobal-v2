"use client";

import { useSyncExternalStore } from "react";

/* Navigation-intent signal.
   ─────────────────────────────────────────────────────────────
   Client-side route changes on this site were taking 5–12 SECONDS
   to commit from animation-heavy pages (measured 2026-08-05: 12.0s
   from /about, 0.5s with the canvases removed — a 24× gap). The
   cause is main-thread starvation: every WebGL shader and canvas
   field keeps painting through the transition, so React never gets
   a slice long enough to commit the new route. To the visitor the
   link simply looks dead.

   This is the shared "a navigation has started" flag. Heavy layers
   subscribe and go quiet until the new page lands:
     • canvas-2D loops skip their tick (the canvas keeps its last
       painted frame, so nothing flashes);
     • shaders swap for a flat stand-in of their own base colour
       (see primitives/PausableMeshGradient).

   Deliberately a module store, not context: the subscribers are
   leaf decorations scattered across every page, and a provider
   re-render on navigation would add exactly the work we are
   trying to avoid. */

type Listener = (navigating: boolean) => void;

let navigating = false;
const listeners = new Set<Listener>();

/** Read the flag imperatively (for rAF loops, which must not re-render). */
export function isNavigating(): boolean {
  return navigating;
}

export function setNavigating(next: boolean): void {
  if (navigating === next) return;
  navigating = next;
  for (const listener of listeners) listener(next);
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Reactive flag for components that must swap what they render. */
export function useNavigating(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigating,
    /* Server + first client paint always read false, so the settled
       markup matches and hydration stays clean. */
    () => false,
  );
}
