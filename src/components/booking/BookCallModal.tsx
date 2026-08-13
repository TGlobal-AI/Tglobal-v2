"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";

import CountryPicker from "@/components/primitives/CountryPicker";
import OpenWeek, {
  detectTimeZone,
  getWeekStart,
  HORIZON_WEEKS,
} from "@/components/contact/OpenWeek";
import { prefetchSlots, weekStartsFrom } from "@/lib/booking/slotsCache";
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

/* Two audiences, two field sets. A startup is asked what stage it is
   at; an established company is asked what it turns over. Neither is
   asked both, because the question that does not apply is the one
   that makes a form feel like paperwork. */
const PATHS = [
  { id: "startup", label: "Startup" },
  { id: "established", label: "Established company" },
] as const;

type PathId = (typeof PATHS)[number]["id"];

const STAGES = [
  { value: "", label: "Select stage" },
  { value: "Idea", label: "Idea" },
  { value: "Bootstrapped", label: "Bootstrapped" },
  { value: "Pre-seed", label: "Pre-seed" },
  { value: "Seed", label: "Seed" },
  { value: "Series A", label: "Series A" },
  { value: "Series B+", label: "Series B or later" },
] as const;

const REVENUES = [
  { value: "", label: "Select revenue" },
  { value: "Under 1", label: "Under ₹1 Cr" },
  { value: "1-10", label: "₹1–10 Cr" },
  { value: "10-50", label: "₹10–50 Cr" },
  { value: "50-250", label: "₹50–250 Cr" },
  { value: "250+", label: "₹250 Cr and above" },
] as const;

const CONTEXT_MAX = 200;

const COPY = {
  step1: {
    eyebrow: "BOOK THE FIRST CALL",
    headBefore: "Start your ",
    headAccent: "Monday.",
    lede: "Tell us who we are meeting, then pick a time.",
    name: "Full name",
    email: "Work email",
    phone: "Phone",
    company: "Company name",
    stage: "Company stage",
    revenue: "Company revenue (₹ Cr)",
    role: "Role / title",
    linkedin: "LinkedIn profile",
    context: "Anything we should know?",
    submit: "Continue to pick a time",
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
  company?: string;
  stage?: string;
  revenue?: string;
  role?: string;
}

export default function BookCallModal() {
  const mounted = useMounted();
  const open = useBookingModalOpen();
  const reduce = useReducedMotion();
  const lenis = useLenis();

  const [step, setStep] = useState<0 | 1>(0);
  const [path, setPath] = useState<PathId>("startup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO2);
  const [company, setCompany] = useState("");
  const [stage, setStage] = useState("");
  const [revenue, setRevenue] = useState("");
  const [role, setRole] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [context, setContext] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);

  const isStartup = path === "startup";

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

  /* ── Warm the calendar while they are still typing.
     The planner only mounts on step two, so its fetch used to start on
     the "Continue" click and the visitor waited on a spinner having
     already done all the work. Firing it here hides the round trip
     inside the seconds spent filling the form. */
  useEffect(() => {
    if (!open) return;
    /* The planner shows a month, so warm the whole horizon — warming
       one week would leave it fetching the rest on arrival, which is
       the wait this prefetch exists to remove. */
    const tz = detectTimeZone();
    for (const w of weekStartsFrom(getWeekStart(), HORIZON_WEEKS)) {
      prefetchSlots(w, tz);
    }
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

  /* ── Smooth wheel scrolling inside the panel.
     The panel opts out of the page's Lenis (see data-lenis-prevent on
     it), which restores scrolling but makes it stepped while the rest
     of the site glides. A nested Lenis instance cannot be used here:
     Lenis walks the whole composed path looking for data-lenis-prevent,
     so an instance whose own wrapper carries the attribute ignores
     every event. This is the same easing by hand, on scrollTop only. */
  useEffect(() => {
    if (!open || reduce) return;
    const el = panelRef.current;
    if (!el) return;

    let target = el.scrollTop;
    let raf = 0;
    let running = false;

    const tick = () => {
      const delta = target - el.scrollTop;
      if (Math.abs(delta) < 0.5) {
        el.scrollTop = target;
        running = false;
        return;
      }
      el.scrollTop += delta * 0.14;
      raf = requestAnimationFrame(tick);
    };

    const onWheel = (e: WheelEvent) => {
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) return;
      /* Some mice report deltas in lines rather than pixels. */
      const step = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;

      /* Drive whichever scroller the pointer is actually over.
         This handler owns the panel and preventDefaults to do it, so a
         wheel over the times list inside the planner used to scroll the
         PANEL and never the list. Yielding instead was not enough
         either: once the nested list reached its end the delta chained
         straight back to the panel, dragging the whole dialog. So the
         nested scroller is driven directly and the event is consumed
         either way — at its end the gesture simply stops, which is what
         overscroll containment is supposed to feel like. */
      let node = e.target as HTMLElement | null;
      while (node && node !== el) {
        const room = node.scrollHeight - node.clientHeight;
        if (room > 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
          e.preventDefault();
          node.scrollTop = Math.max(0, Math.min(room, node.scrollTop + step));
          return;
        }
        node = node.parentElement;
      }
      /* Resync before a fresh gesture: the scrollbar, keyboard and
         browser find-on-page all move scrollTop behind our back. */
      if (!running) target = el.scrollTop;
      const next = Math.max(0, Math.min(max, target + step));
      /* At either end, let the event through rather than trapping it. */
      if (next === target) return;
      e.preventDefault();
      target = next;
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(raf);
    };
  }, [open, reduce, step]);

  const validate = useCallback((): Errors => {
    const next: Errors = {};
    if (!name.trim()) next.name = "Your name is required";
    if (!email.trim()) next.email = "Email is required";
    else if (!isValidEmail(email)) next.email = "Enter a valid email";
    if (!company.trim()) next.company = "Company name is required";
    if (!role.trim()) next.role = "Role is required";

    /* Phone is asked of startups only — the established path trades it
       for revenue, and the invite reaches them by email either way. */
    if (isStartup) {
      const digits = digitsOnly(phone);
      if (!digits) next.phone = "Phone number is required";
      else if (digits.length < country.minDigits)
        next.phone = `Enter ${country.minDigits} digits`;
      if (!stage) next.stage = "Pick a stage";
    } else if (!revenue) {
      next.revenue = "Pick a range";
    }
    return next;
  }, [name, email, phone, company, role, stage, revenue, isStartup, country]);

  /* What travels with the booking into the calendar event. Built from
     the path actually filled in, so an established company never
     carries an empty "stage" line. */
  const details = useMemo(() => {
    const rows = [
      { label: "Type", value: isStartup ? "Startup" : "Established company" },
      { label: "Company", value: company.trim() },
      { label: "Role", value: role.trim() },
      isStartup
        ? { label: "Stage", value: stage }
        : { label: "Revenue (₹ Cr)", value: revenue },
      isStartup
        ? { label: "Phone", value: `${country.dial} ${formatPhone(country, phone)}` }
        : { label: "Context", value: context.trim() },
      { label: "LinkedIn", value: linkedin.trim() },
    ];
    return rows.filter((r) => r.value.trim() !== "");
  }, [isStartup, company, role, stage, revenue, phone, context, linkedin, country]);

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
          renders large blurs hard. Held deliberately dark — the page
          behind is bright Paper with a live mesh gradient, and a light
          scrim let it compete with the panel for attention. */}
      <motion.button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={closeBookingModal}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        className="absolute inset-0 cursor-default bg-[rgba(3,2,11,0.82)]"
      />

      <motion.div
        ref={panelRef}
        /* Lenis binds a global wheel listener that preventDefaults, and
           lenis.stop() does NOT release it — so without this attribute
           the panel's own overflow-y-auto never receives a wheel event
           and the form simply refuses to scroll. Set on the panel, so
           every scrollable descendant (the slot ledger, the day strip)
           inherits the exemption. */
        data-lenis-prevent
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, ease: EASE }}
        className={`relative flex max-h-[92svh] w-full flex-col overflow-y-auto border border-border bg-paper-cream p-6 shadow-[0_24px_60px_-30px_rgba(3,2,11,0.45)] sm:rounded-[4px] sm:p-8 ${
          step === 0 ? "sm:max-w-[720px]" : "sm:max-w-[760px]"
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

            <PathFork
              value={path}
              onChange={(next) => {
                /* The two paths ask different questions, so errors
                   raised against one must not survive into the other. */
                setPath(next);
                setErrors({});
                setAttempted(false);
              }}
              reduce={!!reduce}
            />

            {/* Two columns from `sm` up: the reference pairs the short
                fields, and seven stacked rows would push the button
                below the fold on a laptop. */}
            <div className="mt-2 grid gap-x-7 sm:grid-cols-2">
              <Row
                id="bk-name"
                num="01"
                label={COPY.step1.name}
                value={name}
                onChange={setName}
                error={showErr("name")}
                autoComplete="name"
                placeholder="Your name"
                className={isStartup ? "sm:col-span-2" : undefined}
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

              {isStartup && (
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
                      aria-describedby={
                        showErr("phone") ? "bk-phone-note" : undefined
                      }
                      className="min-h-[48px] w-full border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground outline-none"
                    />
                  </div>
                </RowShell>
              )}

              <Row
                id="bk-company"
                num={isStartup ? "04" : "03"}
                label={COPY.step1.company}
                value={company}
                onChange={setCompany}
                error={showErr("company")}
                autoComplete="organization"
                placeholder="Your company name"
              />

              {isStartup ? (
                <SelectRow
                  id="bk-stage"
                  num="05"
                  label={COPY.step1.stage}
                  value={stage}
                  onChange={setStage}
                  error={showErr("stage")}
                  options={STAGES}
                />
              ) : (
                <SelectRow
                  id="bk-revenue"
                  num="04"
                  label={COPY.step1.revenue}
                  value={revenue}
                  onChange={setRevenue}
                  error={showErr("revenue")}
                  options={REVENUES}
                />
              )}

              <Row
                id="bk-role"
                num={isStartup ? "06" : "05"}
                label={COPY.step1.role}
                value={role}
                onChange={setRole}
                error={showErr("role")}
                autoComplete="organization-title"
                placeholder="Founder, CTO, Product Manager…"
              />
              {/* Paired rather than stacked: the reference is a full
                  page, this is a 92svh panel, and two full-width rows
                  here pushed the submit button below the fold. */}
              <Row
                id="bk-linkedin"
                num={isStartup ? "07" : "06"}
                label={COPY.step1.linkedin}
                value={linkedin}
                onChange={setLinkedin}
                optional
                placeholder="linkedin.com/in/yourprofile"
              />

              {!isStartup && (
                <RowShell
                  id="bk-context"
                  num="07"
                  label={COPY.step1.context}
                  optional
                  filled={context.length > 0}
                  className="sm:col-span-2"
                >
                  <textarea
                    id="bk-context"
                    rows={3}
                    value={context}
                    maxLength={CONTEXT_MAX}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="Share context that would make the call more useful"
                    className="min-h-[72px] w-full resize-none border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground outline-none placeholder:text-tertiary/60"
                  />
                  <p
                    aria-hidden
                    className="mt-1 text-right font-mono text-[11px] tabular-nums text-tertiary"
                  >
                    {context.length}/{CONTEXT_MAX}
                  </p>
                </RowShell>
              )}
            </div>

            <button
              type="button"
              onClick={goToSlots}
              className="focus-ring mt-8 inline-flex min-h-[48px] items-center justify-center gap-2 self-start rounded-full bg-primary px-7 text-[15px] font-medium text-white shadow-[0_10px_26px_-14px_rgba(75,40,255,0.7)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.985]"
            >
              {COPY.step1.submit}
              <span aria-hidden>→</span>
            </button>

            <p className="body-sm mt-6 text-tertiary">{COPY.step1.privacy}</p>
          </>
        ) : (
          <>
            <p className="body-md mt-3 text-muted">
              Thanks, {name.trim().split(" ")[0] || "there"}. Choose a time that
              suits you.
            </p>
            <div className="mt-6">
              <OpenWeek
                prefillName={name}
                prefillEmail={email}
                details={details}
                embedded
              />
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

/* The audience fork. A traveling rule rather than a pill pair — the
   same motif the Ledger uses, and it sits ABOVE the fields on purpose:
   the reference hides this choice at the very bottom, which means you
   discover you picked the wrong path only after filling seven boxes. */
function PathFork({
  value,
  onChange,
  reduce,
}: {
  value: PathId;
  onChange: (next: PathId) => void;
  reduce: boolean;
}) {
  const index = PATHS.findIndex((p) => p.id === value);

  return (
    <div
      role="tablist"
      aria-label="Who is booking"
      className="relative mt-6 flex border-b-2 border-foreground/20"
    >
      {PATHS.map((p) => (
        <button
          key={p.id}
          type="button"
          role="tab"
          aria-selected={value === p.id}
          onClick={() => onChange(p.id)}
          className={`focus-ring relative z-10 min-h-[48px] flex-1 px-2 font-mono text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 ${
            value === p.id
              ? "text-foreground"
              : "text-muted hover:text-foreground-mid"
          }`}
        >
          {p.label}
        </button>
      ))}
      {/* Transform-only, so it never triggers layout. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[2px] left-0 h-[2px] w-1/2 bg-primary"
        style={{
          transform: `translateX(${index * 100}%)`,
          transition: reduce
            ? "none"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </div>
  );
}

function SelectRow({
  id,
  num,
  label,
  value,
  onChange,
  error,
  options,
  className,
}: {
  id: string;
  num: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  options: readonly { readonly value: string; readonly label: string }[];
  className?: string;
}) {
  return (
    <RowShell
      id={id}
      num={num}
      label={label}
      error={error}
      filled={value !== ""}
      className={className}
    >
      {/* Native select on purpose: the OS picker is better on touch and
          a hand-rolled combobox is an accessibility liability. */}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-note` : undefined}
        className={`min-h-[48px] w-full cursor-pointer border-0 bg-transparent px-0 text-[19px] leading-snug outline-none ${
          value ? "text-foreground" : "text-tertiary/60"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </RowShell>
  );
}

function RowShell({
  id,
  num,
  label,
  error,
  filled,
  optional,
  className,
  children,
}: {
  id: string;
  num: string;
  label: string;
  error?: string;
  filled?: boolean;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  /* A ruled row is taller than its input: the label sits above and the
     row's own padding sits below. Clicking that padding used to do
     nothing, which reads as a dead field. Anything in the row that
     isn't itself interactive now hands focus to the control. */
  const focusControl = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("input, select, textarea, button, a")) return;
    const control = document.getElementById(id);
    if (!control) return;
    e.preventDefault();
    control.focus();
  };

  return (
    <div
      onMouseDown={focusControl}
      className={`group cursor-text border-b-2 py-4 transition-colors duration-200 ${
        error
          ? "border-accent-warm"
          : "border-foreground/25 hover:border-foreground/55 focus-within:border-primary"
      } ${className ?? ""}`}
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
          {optional ? (
            <span className="ml-2 font-normal normal-case tracking-normal text-tertiary">
              optional
            </span>
          ) : (
            <>
              <span aria-hidden className="ml-1 text-primary">
                *
              </span>
              <span className="sr-only">(required)</span>
            </>
          )}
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
  optional,
  className,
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
  optional?: boolean;
  className?: string;
}) {
  return (
    <RowShell
      id={id}
      num={num}
      label={label}
      error={error}
      filled={value.trim() !== ""}
      optional={optional}
      className={className}
    >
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
