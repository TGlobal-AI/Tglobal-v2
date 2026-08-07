"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";

import CountryPicker from "@/components/primitives/CountryPicker";
import OpenWeek from "@/components/contact/OpenWeek";
import { useLenis } from "@/components/primitives/SmoothScrollProvider";
import {
  DEFAULT_COUNTRY_ISO2,
  digitsOnly,
  findCountry,
  formatPhone,
} from "@/lib/countries";
import { isValidEmail } from "@/lib/contact/validate";
import {
  BOOKING_HREFS,
  closeBookingModal,
  openBookingModal,
  useBookingModalOpen,
} from "@/lib/bookingModal";
import { useMounted } from "@/lib/useMounted";

/* THE BOOKING MODAL — "three details, then pick a time".
   ─────────────────────────────────────────────────────────────
   Spec: docs/BOOKING-MODAL.md. The flow the client asked for
   (modelled on revspot.ai) but with OUR calendar in step two: the
   Google Calendar backend already in this repo, rendered by the
   house OpenWeek planner. No third-party iframe, no foreign
   branding, no monthly fee.

   Three fields, not the frozen seven: this is a booking, not a
   brief (Rhyth's ruling 2026-08-05; the seven-field schema still
   governs /contact-us, which stays live and unlisted). The
   conversion data is the reason — 3 fields ≈ 25%, 7+ ≈ 7–11%.

   Everything the reference gets wrong is fixed here: real focus
   trap, visible focus rings, Escape, focus returned to the opener,
   reduced-motion parity, programmatic labels, and no backdrop blur
   (banned — Firefox renders it hard).

   Opening is global: any link pointing at the booking surfaces is
   intercepted (see the effect below), so every CTA on the site
   opens this without touching a single call site. */

const EASE = [0.22, 1, 0.36, 1] as const;

const COPY = {
  step1: {
    eyebrow: "BOOK THE FIRST CALL",
    headBefore: "Start your ",
    headAccent: "Monday.",
    lede: "Three details, then pick a time.",
    name: "Full name",
    email: "Work email",
    phone: "Phone",
    submit: "Continue to pick a time",
    footnote: "Rather send a written brief?",
    footnoteLink: "Open the record",
    privacy: "We use these details to prepare the call, nothing else.",
  },
  step2: {
    eyebrow: "ALMOST THERE",
    headBefore: "Pick a ",
    headAccent: "slot.",
  },
} as const;

interface Errors {
  name?: string;
  email?: string;
  phone?: string;
}

export default function BookCallModal() {
  const mounted = useMounted();
  const open = useBookingModalOpen();
  const reduce = useReducedMotion();
  const lenis = useLenis();

  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO2);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const country = useMemo(() => findCountry(countryIso), [countryIso]);

  /* ── Global trigger: intercept every link that points at a
     booking surface. One listener replaces wiring six components. */
  useEffect(() => {
    /* No mounted gate: this must register on the FIRST commit, or the
       navigation handler claims booking links before it exists. */
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as HTMLElement | null)?.closest?.("a[href]") as
        | HTMLAnchorElement
        | null;
      if (!link || link.target === "_blank") return;
      /* The modal's own footnote link must still reach the page. */
      if (link.dataset.noBookingModal !== undefined) return;
      const href = link.getAttribute("href");
      if (!href || !BOOKING_HREFS.includes(href)) return;
      e.preventDefault();
      openBookingModal(link);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  /* ── Reset to a clean sheet whenever it opens. */
  useEffect(() => {
    if (!open) return;
    setStep(0);
    setErrors({});
    setAttempted(false);
  }, [open]);

  /* ── Scroll lock (page AND Lenis) + focus management. */
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    const raf = requestAnimationFrame(() => headingRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [open, lenis]);

  /* ── Escape closes; Tab is trapped inside the panel. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeBookingModal();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === headingRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const validate = useCallback((): Errors => {
    const next: Errors = {};
    if (!name.trim()) next.name = "Your name is required";
    if (!email.trim()) next.email = "Email is required";
    else if (!isValidEmail(email)) next.email = "Enter a valid email";
    const digits = digitsOnly(phone);
    if (!digits) next.phone = "Phone number is required";
    else if (digits.length < country.minDigits)
      next.phone = `Enter ${country.minDigits} digits`;
    return next;
  }, [name, email, phone, country]);

  const goToSlots = () => {
    const next = validate();
    setErrors(next);
    setAttempted(true);
    if (Object.keys(next).length > 0) {
      requestAnimationFrame(() => {
        panelRef.current
          ?.querySelector<HTMLElement>('[aria-invalid="true"]')
          ?.focus();
      });
      return;
    }
    setStep(1);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  if (!mounted || !open) return null;

  const copy = step === 0 ? COPY.step1 : COPY.step2;
  const showErr = (k: keyof Errors) => (attempted ? errors[k] : undefined);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-heading"
      className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center"
    >
      {/* Scrim. Flat ink, no blur: paper does not frost, and Firefox
          renders large blurs hard. */}
      <motion.button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={closeBookingModal}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        className="absolute inset-0 cursor-default bg-[rgba(3,2,11,0.44)]"
      />

      <motion.div
        ref={panelRef}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        className={`relative flex max-h-[92svh] w-full flex-col overflow-y-auto border border-border bg-paper-cream p-6 shadow-[0_24px_60px_-30px_rgba(3,2,11,0.45)] sm:rounded-[4px] sm:p-8 ${
          step === 0 ? "sm:max-w-[560px]" : "sm:max-w-[760px]"
        }`}
      >
        <div className="flex items-start justify-between gap-6">
          <p className="editorial-label m-0 text-foreground-mid">
            <span aria-hidden className="text-primary">
              ●
            </span>
            <span>{copy.eyebrow}</span>
          </p>
          <button
            type="button"
            onClick={closeBookingModal}
            aria-label="Close"
            className="focus-ring -mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[22px] leading-none text-foreground-mid transition-colors hover:text-foreground"
          >
            <span aria-hidden>×</span>
          </button>
        </div>

        <h2
          id="booking-modal-heading"
          ref={headingRef}
          tabIndex={-1}
          className="display-md mt-5 text-balance outline-none"
        >
          {copy.headBefore}
          <span
            className="italic text-primary"
            style={{ fontFamily: "var(--font-instrument-serif), Georgia, serif" }}
          >
            {copy.headAccent}
          </span>
        </h2>

        {step === 0 ? (
          <>
            <p className="body-md mt-3 text-muted">{COPY.step1.lede}</p>

            <div className="mt-6">
              <Row
                id="bk-name"
                num="01"
                label={COPY.step1.name}
                value={name}
                onChange={setName}
                error={showErr("name")}
                autoComplete="name"
                placeholder="Your name"
              />
              <Row
                id="bk-email"
                num="02"
                label={COPY.step1.email}
                value={email}
                onChange={setEmail}
                error={showErr("email")}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
              />
              <RowShell
                id="bk-phone"
                num="03"
                label={COPY.step1.phone}
                error={showErr("phone")}
                filled={phone.length > 0}
              >
                <div className="flex items-stretch gap-2">
                  <CountryPicker value={countryIso} onChange={setCountryIso} />
                  <input
                    id="bk-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={formatPhone(country, phone)}
                    onChange={(e) =>
                      setPhone(
                        digitsOnly(e.target.value).slice(0, country.maxDigits),
                      )
                    }
                    aria-invalid={!!showErr("phone")}
                    aria-describedby={showErr("phone") ? "bk-phone-note" : undefined}
                    className="min-h-[48px] w-full border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground outline-none"
                  />
                </div>
              </RowShell>
            </div>

            <button
              type="button"
              onClick={goToSlots}
              className="focus-ring mt-8 inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-full bg-primary px-7 text-[15px] font-medium text-white shadow-[0_10px_26px_-14px_rgba(75,40,255,0.7)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.985]"
            >
              {COPY.step1.submit}
              <span aria-hidden>→</span>
            </button>

            <p className="body-sm mt-6 text-tertiary">
              {COPY.step1.footnote}{" "}
              <Link
                href="/contact-us"
                data-no-booking-modal
                className="text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary"
              >
                {COPY.step1.footnoteLink}
              </Link>
            </p>
            <p className="body-sm mt-2 text-tertiary">{COPY.step1.privacy}</p>
          </>
        ) : (
          <>
            <p className="body-md mt-3 text-muted">
              Thanks, {name.trim().split(" ")[0] || "there"}. Choose a time that
              suits you.
            </p>
            <div className="mt-6">
              <OpenWeek prefillName={name} prefillEmail={email} embedded />
            </div>
            <button
              type="button"
              onClick={() => setStep(0)}
              className="focus-ring mt-6 min-h-[48px] self-start px-1 text-[15px] text-foreground-mid underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
            >
              Back to details
            </button>
          </>
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

/* ── Ledger rows, same anatomy as the intake sheet ───────────── */

function RowShell({
  id,
  num,
  label,
  error,
  filled,
  children,
}: {
  id: string;
  num: string;
  label: string;
  error?: string;
  filled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`group border-b-2 py-4 transition-colors duration-200 ${
        error
          ? "border-accent-warm"
          : "border-foreground/25 hover:border-foreground/55 focus-within:border-primary"
      }`}
    >
      <div className="flex items-baseline gap-3">
        <span
          aria-hidden
          className={`font-mono text-[11px] tabular-nums tracking-[0.14em] transition-colors duration-200 group-focus-within:text-primary ${
            error ? "text-accent-warm" : filled ? "text-foreground" : "text-muted"
          }`}
        >
          {num}
        </span>
        <label
          htmlFor={id}
          className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid"
        >
          {label}
          <span aria-hidden className="ml-1 text-primary">
            *
          </span>
          <span className="sr-only">(required)</span>
        </label>
      </div>
      <div className="mt-2">{children}</div>
      <p
        id={`${id}-note`}
        className={`mt-1 font-mono text-[11px] leading-snug ${
          error ? "text-accent-warm" : "hidden"
        }`}
      >
        {error ? `✗ ${error}` : ""}
      </p>
    </div>
  );
}

function Row({
  id,
  num,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
}: {
  id: string;
  num: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <RowShell id={id} num={num} label={label} error={error} filled={value.trim() !== ""}>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-note` : undefined}
        className="min-h-[48px] w-full border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground placeholder:text-tertiary/60 outline-none"
      />
    </RowShell>
  );
}
