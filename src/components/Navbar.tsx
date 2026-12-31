"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LogoMark from "./primitives/LogoMark";

/* ─── NavLink — picks Next.js Link for routes vs plain <a> for anchors.
   ─────────────────────────────────────────────────────────────
   • Routes ("/work", "/about", "/contact") → <Link>: SPA-fast,
     PageTransition runs the fade animation between pages.
   • In-page anchors ("#talk-to-us") → <a>: Lenis (smooth scroll)
     intercepts the click and animates the scroll. Routing through
     Next.js Link would trigger a full page change instead.
   • Cross-page anchors ("/#talk-to-us") → <Link>: Next routes to /
     and the browser's hash-scroll restoration takes over. Works from
     any page so the CTA pill keeps its target reachable site-wide.
   • aria-current — when the link's `href` matches the current pathname
     we tag it `aria-current="page"`. Screen readers announce "current
     page" and the .nav-link CSS shows a persistent underline. */
function NavLink({
  href,
  className,
  onClick,
  children,
  ariaLabel,
  ariaCurrent,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
  ariaCurrent?: "page" | undefined;
}) {
  /* Pure in-page anchor — keep as <a> for Lenis to intercept. */
  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        aria-label={ariaLabel}
        aria-current={ariaCurrent}
      >
        {children}
      </a>
    );
  }
  /* Route or cross-page anchor — Next.js Link handles both. */
  return (
    <Link
      href={href}
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
    >
      {children}
    </Link>
  );
}

/* Why `absolute` (not `fixed` or `sticky`):
   ──────────────────────────────────────────
   The navbar lives inside the hero only — the user sees it on first
   paint over the hero, and it scrolls away naturally with the rest of
   the document as they scroll into Stats / Problem / etc. With
   `absolute inset-x-0 top-0`, the header sits at the top of its
   containing block (the body, since Navbar is rendered above <main> in
   page.tsx) and participates in document scroll: as the user scrolls
   down, the navbar's box translates up off-screen with the page and is
   no longer in viewport once we're past hero-height (~95 px navbar +
   hero height).

   Knock-on simplifications now that nav is hero-scoped:
     • No more `scrolled` state / scroll listener — there is no
       "navbar overlapping content past the hero" condition to drive a
       background blur swap. Background stays transparent so the hero
       art reads through.
     • No more transform/hide-on-scroll plumbing — the navbar simply
       leaves the viewport via document scroll, no separate animation
       needed.
     • `header-slide` keyframe (small -14 px arrival slide-down) is
       still played once on mount to soften the initial paint. */


interface NavLink {
  readonly label: string;
  readonly href: string;
}

/* Nav links — multi-page architecture.
   ────────────────────────────────────────────────────────────
   Each link points to a top-level marketing route. Links to
   in-page anchors on the home page (#problem, #how-it-works,
   #capabilities, #faq) are reachable by scrolling on /, by
   clicking through Footer's quick-links, or by deep-linking
   (e.g. /#problem from any page).

   Add a route here ONLY after its page.tsx exists, otherwise
   visitors hit a 404. */
/* Cross-page anchors use "/#..." so the link resolves from any
   route (e.g. clicking "Problem" while on /about routes the user
   to / then scrolls to #problem).

   2026-07-04 (Dhruv): "How It Works" and "Services" dropped from
   the chrome — the /process and /work PAGES own those stories now,
   and seven links crowded the bar. The homepage sections still
   exist and stay reachable by scrolling, via Footer quick-links,
   or by deep link (/#how-it-works, /#services).

   Order: homepage scroll order first (Problem → Capabilities),
   then the standalone routes in buyer-journey order: Work (proof)
   → Process (method) → About Us (who) → Blog (ongoing writing).

   2026-12-30: Blog added at the owner's request, taking the bar back
   to seven links. "Blog" is the shortest label on the bar; layout was
   re-measured at 800/1024/1280/1440px when it went in. */
const NAV_LINKS: readonly NavLink[] = [
  { label: "Problem", href: "/#problem" },
  { label: "Capabilities", href: "/#capabilities" },
  { label: "Work", href: "/work" },
  { label: "Process", href: "/process" },
  { label: "About Us", href: "/about" },
  { label: "Blog", href: "/blog" },
  /* Contact Us opens the booking modal rather than routing anywhere —
     the interceptor in BookCallModal claims #book-a-call. It sits in
     the nav as well as the trailing pill because visitors look for the
     word "Contact", not for a CTA labelled something else. */
  { label: "Contact Us", href: "#book-a-call" },
] as const;

/* Theme — light vs dark hero.
   ────────────────────────────────────────────────────────────
   The Navbar lives over the hero (absolute positioning, scrolls away
   with the document — see top-of-file comment). So the legible
   text colour depends on what's behind it:
     • light  → lavender wash / white  → dark text  (default)
     • dark   → near-black / gradient  → white text
   We expose the choice as a prop so each page declares its own
   theme at the call site (no automatic pathname sniffing — easier
   to grep, easier to override, no surprise behaviour for new
   pages). The actual recolouring is done via CSS custom
   properties scoped to the <header> element so .nav-link, the
   LogoMark, and the burger all inherit the same value. */
export type NavbarTheme = "light" | "dark";

interface NavbarProps {
  /** Theme based on the hero background. Defaults to "light". */
  theme?: NavbarTheme;
}

/* Per-theme CSS variable bundles. The keys map to the variables
   read by .nav-link in globals.css plus a few we use inline (logo
   colour, burger hover background). Using `as const` keeps the
   TypeScript narrowing intact and the bundle inlines cleanly into
   the style attribute. */
const THEME_TOKENS = {
  light: {
    "--nav-fg": "var(--color-foreground)",
    "--nav-fg-hover": "var(--color-primary)",
    "--nav-accent": "var(--color-primary)",
    "--nav-burger-hover": "rgba(21, 19, 30, 0.05)",
  },
  dark: {
    "--nav-fg": "#ffffff",
    /* Stay white on hover — going purple-on-dark dims the contrast.
       The animated underline (--nav-accent) keeps the brand colour. */
    "--nav-fg-hover": "#ffffff",
    "--nav-accent": "var(--color-primary)",
    "--nav-burger-hover": "rgba(255, 255, 255, 0.08)",
  },
} as const;

export default function Navbar({ theme = "light" }: NavbarProps = {}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  /* Liquid Glass capsule tightens once the page scrolls. */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const pathname = usePathname();

  /* Active route detection.
     ─────────────────────────────
     A link is "current" when its href is the exact pathname (so
     /work is active on /work but NOT on /work/skyline — the slug
     page has its own breadcrumb-style "← All work" affordance).
     Returns "page" for the current link, undefined otherwise so
     React drops the attribute entirely (cleaner than empty
     string). */
  const isCurrent = (href: string): "page" | undefined =>
    pathname === href ? "page" : undefined;

  /* Resolve the theme token bundle once per render. Cast through
     CSSProperties so TypeScript accepts the custom-property keys. */
  const themeStyle = THEME_TOKENS[theme] as React.CSSProperties;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const { body } = document;
    const prev = body.style.overflow;
    body.style.overflow = mobileOpen ? "hidden" : prev;
    return () => {
      body.style.overflow = prev;
    };
  }, [mobileOpen]);

  /* Focus management for the mobile drawer.
     ──────────────────────────────────────────
     • On open → move focus into the first link so keyboard / screen-reader
       users land inside the menu instead of having to tab through the page.
     • On close (only if it was previously open) → return focus to the
       burger button so the trigger keeps the focus context. The
       wasOpenRef gate prevents stealing focus on initial mount. */
  useEffect(() => {
    if (mobileOpen) {
      requestAnimationFrame(() => {
        drawerRef.current?.querySelector<HTMLElement>("a")?.focus();
      });
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      burgerRef.current?.focus();
      wasOpenRef.current = false;
    }
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <header
      /* `absolute` (see top-of-file comment) so the navbar lives at the
         top of the document, scrolls away with the hero, and never
         overlaps later sections. Background stays transparent so the
         hero art reads through; no scroll-driven swap.

         The `style` prop merges the entrance-animation keyframe with
         the per-theme CSS variables. The variables cascade to .nav-link
         (via globals.css), to LogoMark (via inherited `color`), and to
         the burger button (via the inline var() lookup). */
      className="fixed inset-x-0 top-0 z-50 w-full bg-transparent px-3 pt-3 sm:px-5 sm:pt-4"
      style={{
        /* `backwards`, not `both`: a held transform after the entrance
           stops the glass capsule's backdrop blur in Chrome. */
        animation: "header-slide 0.6s cubic-bezier(0.22,1,0.36,1) backwards",
        color: "var(--nav-fg)",
        ...themeStyle,
      }}
    >
      {/* Floating Liquid Glass capsule (iOS-style). Dark pages get ink
          glass so white text keeps its contrast. */}
      <div
        className={`${theme === "dark" ? "lg-dark" : "lg"} mx-auto flex w-full items-center justify-between rounded-full transition-[max-width,padding,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          scrolled
            ? "max-w-[1180px] py-1.5 pl-4 pr-1.5 sm:pl-5"
            : "max-w-[1320px] py-2 pl-5 pr-2 sm:pl-6"
        }`}
      >
        {/* Logo — always routes to home (/), not the in-page anchor.
            Convention: clicking the logo always takes you to the
            homepage of the site, regardless of which page you're on.
            Color is inherited from <header> via currentColor so the
            same component reads on light AND dark heroes. */}
        <NavLink
          href="/"
          ariaLabel="TGlobal home"
          className="focus-ring inline-flex items-center transition-transform duration-300 hover:-translate-y-[1px]"
        >
          <LogoMark size={scrolled ? 32 : 36} />
        </NavLink>

        {/* Desktop nav — Figma spec: gap 24px between items */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex lg:gap-2"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              className={`nav-link rounded-full px-2.5 py-1.5 text-[17px] transition-colors hover:bg-white/40 lg:px-3 lg:text-[18px] ${theme === "dark" ? "!text-white hover:bg-white/10" : ""}`}
              ariaCurrent={isCurrent(link.href)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA — routes to the contact form. The brand-purple
            pill reads on every theme so it doesn't need a dark-mode
            variant. */}
        <NavLink
          href="#book-a-call"
          className="pill pill-primary focus-ring hidden !h-11 !text-[18px] md:inline-flex"
        >
          Start Building
        </NavLink>

        {/* Mobile burger — color inherits from <header> (currentColor).
            Hover background reads --nav-burger-hover via the
            .nav-burger CSS class so the same element themes
            automatically per-page (see globals.css). */}
        <button
          ref={burgerRef}
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
          className="nav-burger focus-ring inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors md:hidden"
        >
          <BurgerIcon open={mobileOpen} />
        </button>
      </div>

      {/* Mobile drawer
          ──────────────────────────────────────────────────
          • `inert` removes contents from focus order AND a11y tree when
            closed (replaces the previous aria-hidden, which was a WCAG
            violation because focusable links were marked hidden).
          • `dvh` — dynamic viewport height — accounts for the iOS Safari
            URL bar so the drawer never clips on small phones (iPhone SE
            375×667 etc.). 80px is the rendered header height. */}
      {/* Drawer transition tuning.
            • `transition-[max-height,opacity]` is mismatched with the
              ms timings below — switching to inline style so both
              max-height and opacity get the SAME ease but different
              durations (opacity completes 100ms earlier so the panel
              feels arrived before its content reflows in).
            • Bezier (0.32, 0.72, 0, 1) is a Material-style "decelerate"
              curve — slow exit, fast settle. Reads as a panel
              gracefully landing rather than the previous linear-ish
              snap that the default Tailwind `ease` produces.
            • 380ms open, 280ms close — closing is intentionally
              faster than opening so dismissing feels responsive while
              opening feels deliberate. Achieved via two ms values
              swapped by `mobileOpen`. */}
      <div
        ref={drawerRef}
        id="mobile-menu"
        inert={!mobileOpen}
        className={`overflow-hidden md:hidden ${
          mobileOpen ? "max-h-[calc(100dvh-80px)] opacity-100" : "max-h-0 opacity-0"
        }`}
        style={{
          transition: mobileOpen
            ? "max-height 380ms cubic-bezier(0.32, 0.72, 0, 1), opacity 280ms cubic-bezier(0.32, 0.72, 0, 1)"
            : "max-height 280ms cubic-bezier(0.32, 0.72, 0, 1), opacity 200ms cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      >
        <div className={`${theme === "dark" ? "lg-dark" : "lg"} mx-auto mt-2 max-w-[1320px] rounded-[28px] px-6 py-5`}>
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                onClick={closeMobile}
                className={`rounded-2xl px-3 py-3 text-lg font-medium tracking-[-0.02em] transition-colors ${theme === "dark" ? "text-white hover:bg-white/10" : "text-foreground hover:bg-white/50"}`}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink
              href="#book-a-call"
              onClick={closeMobile}
              className="pill pill-primary focus-ring mt-4 self-start"
            >
              Start Building
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}

function BurgerIcon({ open }: { open: boolean }) {
  /* Smoother burger ↔ cross morph.
       OLD approach animated 4 endpoint coordinates per line on
       `transition: all`, producing a visible kink mid-flight as the
       top-left and bottom-right coordinates moved on independent
       linear paths. Each line's two endpoints would arrive at the
       cross at slightly different sub-frame times, so the morph
       looked stuttered on phones.
       NEW approach keeps the line endpoints FIXED in SVG space and
       rotates the line as a whole around the SVG centre. One
       transform per line = one easing curve = no visible kink.
         • Top line:    rotate(45°) + translateY(5px)
         • Middle line: scaleX(0) + opacity(0)  (folds into centre)
         • Bottom line: rotate(-45°) + translateY(-5px)
       The bottom line trails the top by 40ms, giving the morph a
       coordinated "hand drawing the cross" feel instead of an
       instant simultaneous flip. */
  const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
  const DUR = 350;
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <line
        x1="4"
        y1="6"
        x2="18"
        y2="6"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        style={{
          transformOrigin: "11px 11px",
          transform: open
            ? "translateY(5px) rotate(45deg)"
            : "translateY(0) rotate(0deg)",
          transition: `transform ${DUR}ms ${EASE}`,
        }}
      />
      <line
        x1="4"
        y1="11"
        x2="18"
        y2="11"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        style={{
          transformOrigin: "11px 11px",
          transform: open ? "scaleX(0)" : "scaleX(1)",
          opacity: open ? 0 : 1,
          transition: `transform ${DUR}ms ${EASE}, opacity ${Math.round(DUR * 0.6)}ms ${EASE}`,
        }}
      />
      <line
        x1="4"
        y1="16"
        x2="18"
        y2="16"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        style={{
          transformOrigin: "11px 11px",
          transform: open
            ? "translateY(-5px) rotate(-45deg)"
            : "translateY(0) rotate(0deg)",
          transition: `transform ${DUR}ms ${EASE} 40ms`,
        }}
      />
    </svg>
  );
}
