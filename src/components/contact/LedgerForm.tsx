"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import CountryPicker from "@/components/primitives/CountryPicker";
import { useMounted } from "@/lib/useMounted";
import {
  DEFAULT_COUNTRY_ISO2,
  digitsOnly,
  findCountry,
  formatPhone,
} from "@/lib/countries";
import {
  emptyForm,
  NOTES_MAX,
  REVENUE_OPTIONS,
  STAGE_OPTIONS,
  SHARED_KEYS,
  type FieldKey,
  type FormMode,
  type FormState,
} from "@/lib/contact/schema";
import { submitEnquiry, SUBMIT_FALLBACK_MESSAGE } from "@/lib/contact/submit";
import { validateForm, type FormErrors } from "@/lib/contact/validate";

import { LEDGER } from "./ledgerContent";

/* № 02 — THE RECORD.
   ─────────────────────────────────────────────────────────────
   The enquiry as an intake ledger: a ruled sheet you write onto,
   three leaves deep. Fields sit ON the ruling at 48px so the form
   reads as typed onto the page rather than boxed on top of it, and
   validation lives in the right margin as a clerk's annotation
   instead of red-bordering the field.

   Three steps, not one scroll: the schema is seven rows per path and
   the research is clear that chunking beats a wall. Progress is kept
   in sessionStorage so a refresh mid-fill does not cost the record —
   the one real failure mode of multi-step forms.

   The field schema is NOT owned here. It lives in src/lib/contact so
   this and the homepage CTA are literally the same form. */

const STORAGE_KEY = "tg:ledger:v1";
const EASE = [0.22, 1, 0.36, 1] as const;

/* Leaf choreography: rows arrive one after another, transform+opacity
   only. With motion off the container starts at `false`, so the
   settled layout is identical in both states. */
const LEAF_VARIANTS = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.25, ease: EASE, staggerChildren: 0.07 },
  },
} as const;
const ROW_VARIANTS = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
} as const;

type Status = "idle" | "submitting" | "success" | "failure";

/** Which keys each step is responsible for, per path. */
const STEP_FIELDS: Record<FormMode, readonly (readonly FieldKey[])[]> = {
  project: [
    ["name", "email"],
    ["company", "role", "revenue"],
    ["linkedin", "notes"],
  ],
  startup: [
    ["name", "email"],
    ["company", "role", "stage", "phone"],
    ["linkedin"],
  ],
};

interface Persisted {
  form: FormState;
  mode: FormMode;
  step: number;
}

/* Continuous line numbers for the record: 01…07 running across all
   three leaves, derived from the same schema that owns field order so
   the numbering and the steps can never drift apart. The fork is the
   record's cover choice, not a numbered line. */
const fieldNumber = (mode: FormMode, key: FieldKey): string =>
  String(STEP_FIELDS[mode].flat().indexOf(key) + 1).padStart(2, "0");

export default function LedgerForm() {
  const mounted = useMounted();
  const reduce = useReducedMotion();

  const [mode, setMode] = useState<FormMode>("project");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(DEFAULT_COUNTRY_ISO2),
  );
  const [errors, setErrors] = useState<FormErrors>({});
  /* Fields are only validated after the user has tried to leave a step;
     nobody should be scolded for a field they have not finished. */
  const [dirtySteps, setDirtySteps] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");
  const [intake, setIntake] = useState("");

  const liveRef = useRef<HTMLParagraphElement>(null);
  const country = useMemo(() => findCountry(form.countryIso), [form.countryIso]);
  const steps = STEP_FIELDS[mode];
  const isLast = step === steps.length - 1;

  /* Restore an interrupted record. Runs after mount so SSR and first
     client paint agree (the house hydration rule). */
  useEffect(() => {
    if (!mounted) return;
    let raf = 0;
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Persisted>;
      /* Committed on the next frame, not in the effect body: a
         synchronous setState here cascades an extra render pass on
         every mount. One frame is imperceptible for a draft restore. */
      raf = requestAnimationFrame(() => {
        const nextMode =
          saved.mode === "project" || saved.mode === "startup"
            ? saved.mode
            : "project";
        const hasContent =
          !!saved.form && Object.values(saved.form).some((v) => v !== "" && v !== DEFAULT_COUNTRY_ISO2);
        if (saved.form) {
          setForm({ ...emptyForm(DEFAULT_COUNTRY_ISO2), ...saved.form });
        }
        setMode(nextMode);
        if (typeof saved.step === "number") {
          /* Clamp against the RESTORED mode's own leaf count — the two
             paths could diverge in length someday. */
          const max = STEP_FIELDS[nextMode].length - 1;
          setStep(Math.min(Math.max(saved.step, 0), max));
        }
        /* The visible restored-pill was removed by ruling; the reader
           is still told through the live region (silent restoration
           reads as a haunted form to a screen reader). */
        if (hasContent && liveRef.current) {
          liveRef.current.textContent =
            "Your earlier draft was restored. Nothing has been sent.";
        }
      });
    } catch {
      /* A corrupt draft must never block the form; start clean. */
      sessionStorage.removeItem(STORAGE_KEY);
    }
    return () => cancelAnimationFrame(raf);
  }, [mounted]);

  useEffect(() => {
    if (!mounted || status === "success") return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ form, mode, step }));
    } catch {
      /* Private mode / quota: persistence is a convenience, not a
         requirement. Losing it must not break the submit path. */
    }
  }, [mounted, form, mode, step, status]);

  const update = useCallback(
    <K extends FieldKey>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        if (!prev[key]) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    },
    [],
  );

  /* Switching path keeps everything the two paths share. Losing a
     typed name because someone reconsidered which box they tick is
     the kind of small betrayal that loses the lead. */
  const switchMode = (next: FormMode) => {
    if (next === mode) return;
    setForm((prev) => {
      const fresh = emptyForm(prev.countryIso);
      for (const k of SHARED_KEYS) fresh[k] = prev[k];
      return fresh;
    });
    setErrors({});
    setMode(next);
  };

  const stepErrors = (index: number): FormErrors => {
    const all = validateForm(form, mode);
    const keys = steps[index];
    const out: FormErrors = {};
    for (const k of keys) if (all[k]) out[k] = all[k];
    return out;
  };

  const announce = (msg: string) => {
    if (liveRef.current) liveRef.current.textContent = msg;
  };

  /* The visible LEAF x/3 marker was removed in the minimal pass; leaf
     changes are still announced, and focus moves to the new leaf's
     first control so keyboard and SR users keep their place. */
  const announceLeaf = (index: number) => {
    announce(`Leaf ${index + 1} of ${steps.length}. ${LEDGER.stepTitles[index]}`);
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(
          "[data-ledger] input, [data-ledger] select, [data-ledger] textarea",
        )
        ?.focus();
    });
  };

  const goNext = () => {
    const errs = stepErrors(step);
    setDirtySteps((prev) => new Set(prev).add(step));
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      const count = Object.keys(errs).length;
      announce(`${count} ${count === 1 ? "entry needs" : "entries need"} attention.`);
      /* Focus the first invalid VISIBLE control after React commits. */
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(
          '[data-ledger] [aria-invalid="true"]',
        );
        el?.focus();
      });
      return;
    }
    setErrors({});
    const next = Math.min(step + 1, steps.length - 1);
    setStep(next);
    announceLeaf(next);
  };

  const goBack = () => {
    setErrors({});
    const prev = Math.max(step - 1, 0);
    setStep(prev);
    announceLeaf(prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    const all = validateForm(form, mode);
    if (Object.keys(all).length > 0) {
      setErrors(all);
      setDirtySteps(new Set([0, 1, 2]));
      /* Send the user back to the earliest step that still has a gap,
         otherwise the errors are invisible behind the current leaf. */
      const bad = steps.findIndex((keys) => keys.some((k) => all[k]));
      if (bad >= 0 && bad !== step) setStep(bad);
      announce("Some entries need attention before this can be filed.");
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('[data-ledger] [aria-invalid="true"]')
          ?.focus();
      });
      return;
    }

    setStatus("submitting");
    setSubmitError("");
    const result = await submitEnquiry(form, mode);
    if (result.ok) {
      const now = new Date();
      /* Millisecond epoch in base36 (~7 chars, unique per ms) — the old
         seconds%10000 cycled every 2.8 hours, so two briefs in a busy
         week could share a number. This stays mono-aesthetic and is
         effectively collision-free for a single inbox. */
      setIntake(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${now
          .getTime()
          .toString(36)
          .toUpperCase()}`,
      );
      setStatus("success");
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        /* nothing to clean up */
      }
      return;
    }
    setStatus("failure");
    setSubmitError(result.message || SUBMIT_FALLBACK_MESSAGE);
  };

  if (status === "success") {
    return <FiledRecord form={form} intake={intake} reduce={!!reduce} />;
  }

  const showErr = (k: FieldKey) => (dirtySteps.has(step) ? errors[k] : undefined);

  return (
    <form
      data-ledger
      onSubmit={handleSubmit}
      className="relative mx-auto max-w-[52rem]"
      noValidate
      aria-label="The intake record"
    >
      <p ref={liveRef} role="status" aria-live="polite" className="sr-only" />

      <div className="min-w-0">

      {/* The fork — first line of the record, as pure typography (the
          traveling underline, Rhyth-ruled): two lines of type, and one
          violet underline that glides to the chosen path. Active text
          is ink at 600; violet stays punctuation. An invisible bold
          sizer inside each label locks its width so the weight shift
          cannot jitter the row while the line travels. */}
      <fieldset className="pb-2">
        {/* Visually removed by ruling; the fieldset keeps its
            accessible name for screen readers. */}
        <legend className="sr-only">{LEDGER.forkPrompt}</legend>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-10">
          {LEDGER.paths.map((p) => {
            const active = mode === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => switchMode(p.value as FormMode)}
                aria-pressed={active}
                className="focus-ring group relative min-h-[48px] text-left"
              >
                <span className="relative inline-block pb-2">
                  <span
                    className={`text-[17px] transition-colors duration-200 ${
                      active
                        ? "font-semibold text-foreground"
                        : "font-normal text-muted group-hover:text-foreground"
                    }`}
                  >
                    {p.label}
                  </span>
                  <span
                    aria-hidden
                    className="invisible block h-0 overflow-hidden text-[17px] font-semibold"
                  >
                    {p.label}
                  </span>
                  {active ? (
                    <motion.span
                      layoutId="fork-underline"
                      aria-hidden
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: "tween", duration: 0.25, ease: EASE }
                      }
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-foreground/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="relative">
      {/* initial gates on mounted && !reduce (house hydration law):
          useReducedMotion is false during SSR but true on a reduce
          user's first client render, and an ungated `initial` would
          flash the mismatch. Cost: the very first paint skips the
          entrance stagger; every leaf turn after mount still plays. */}
      <motion.div
        key={`${mode}-${step}`}
        variants={LEAF_VARIANTS}
        initial={mounted && !reduce ? "hidden" : false}
        animate="show"
        className="mt-8"
      >
        {step === 0 && (
          <>
            <Row
              id="lg-name"
              num={fieldNumber(mode, "name")}
              label={LEDGER.labels.name}
              required
              error={showErr("name")}
              value={form.name}
              onChange={(v) => update("name", v)}
              placeholder={LEDGER.placeholders.name}
              autoComplete="name"
            />
            <Row
              id="lg-email"
              num={fieldNumber(mode, "email")}
              label={mode === "project" ? LEDGER.labels.workEmail : LEDGER.labels.email}
              required
              type="email"
              error={showErr("email")}
              value={form.email}
              onChange={(v) => update("email", v)}
              placeholder={LEDGER.placeholders.email}
              autoComplete="email"
            />
          </>
        )}

        {step === 1 && (
          <>
            <Row
              id="lg-company"
              num={fieldNumber(mode, "company")}
              label={LEDGER.labels.company}
              required
              error={showErr("company")}
              value={form.company}
              onChange={(v) => update("company", v)}
              placeholder={LEDGER.placeholders.company}
              autoComplete="organization"
            />
            <Row
              id="lg-role"
              num={fieldNumber(mode, "role")}
              label={LEDGER.labels.role}
              required
              error={showErr("role")}
              value={form.role}
              onChange={(v) => update("role", v)}
              placeholder={LEDGER.placeholders.role}
              autoComplete="organization-title"
            />
            {mode === "project" ? (
              <SelectRow
                id="lg-revenue"
                num={fieldNumber(mode, "revenue")}
                label={LEDGER.labels.revenue}
                required
                error={showErr("revenue")}
                value={form.revenue}
                onChange={(v) => update("revenue", v)}
                options={REVENUE_OPTIONS}
              />
            ) : (
              <>
                <SelectRow
                  id="lg-stage"
                  num={fieldNumber(mode, "stage")}
                  label={LEDGER.labels.stage}
                  required
                  error={showErr("stage")}
                  value={form.stage}
                  onChange={(v) => update("stage", v)}
                  options={STAGE_OPTIONS}
                />
                <RowShell
                  id="lg-phone"
                  num={fieldNumber(mode, "phone")}
                  label={LEDGER.labels.phone}
                  required
                  error={showErr("phone")}
                  filled={form.phone.length > 0}
                >
                  <div className="flex items-stretch gap-2">
                    <CountryPicker
                      value={form.countryIso}
                      onChange={(iso) => update("countryIso", iso)}
                    />
                    <input
                      id="lg-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={formatPhone(country, form.phone)}
                      onChange={(e) =>
                        update(
                          "phone",
                          digitsOnly(e.target.value).slice(0, country.maxDigits),
                        )
                      }
                      aria-invalid={!!showErr("phone")}
                      aria-describedby={showErr("phone") ? "lg-phone-note" : undefined}
                      className="min-h-[48px] w-full border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground outline-none sm:text-[22px]"
                    />
                  </div>
                </RowShell>
              </>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <Row
              id="lg-linkedin"
              num={fieldNumber(mode, "linkedin")}
              label={LEDGER.labels.linkedin}
              error={showErr("linkedin")}
              value={form.linkedin}
              onChange={(v) => update("linkedin", v)}
              placeholder={LEDGER.placeholders.linkedin}
              autoComplete="url"
            />
            {mode === "project" && (
              <RowShell
                id="lg-notes"
                num={fieldNumber(mode, "notes")}
                label={LEDGER.labels.notes}
                filled={form.notes.trim() !== ""}
              >
                <textarea
                  id="lg-notes"
                  rows={4}
                  maxLength={NOTES_MAX}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder={LEDGER.placeholders.notes}
                  className="w-full resize-none border-0 bg-transparent px-0 py-2 text-[19px] leading-[1.6] text-foreground placeholder:text-tertiary/70 outline-none sm:text-[22px]"
                />
                <p className="mt-1 text-right font-mono text-[11px] tabular-nums text-muted">
                  {form.notes.length}/{NOTES_MAX}
                </p>
              </RowShell>
            )}
            <p className="body-sm mt-2 max-w-[52ch] text-muted">
              {LEDGER.beforeFiling}
            </p>
          </>
        )}
      </motion.div>

      {/* Edge navigation (xl+): arrows flank the sheet at its vertical
          center, out in the empty page margins. The forward arrow
          breathes (edge-pulse); hover inks it violet and nudges it
          onward. The keys on the right control matter: without them
          React reconciles Continue/File as one button and a mid-click
          type swap posts the form early (the React-19 gotcha). */}
      {step > 0 && (
        <button
          key="edge-back"
          type="button"
          onClick={goBack}
          className="focus-ring group absolute top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 text-foreground-mid transition-colors duration-200 hover:text-primary xl:-left-32 xl:flex"
        >
          <span
            aria-hidden
            className="text-[26px] leading-none transition-transform duration-200 group-hover:-translate-x-1"
          >
            ←
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            {LEDGER.back}
          </span>
        </button>
      )}
      {!isLast ? (
        <button
          key="edge-next"
          type="button"
          onClick={goNext}
          className="focus-ring group absolute top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 text-foreground-mid transition-colors duration-200 hover:text-primary xl:-right-32 xl:flex"
        >
          <span
            aria-hidden
            className="edge-pulse text-[26px] leading-none transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            {LEDGER.next}
          </span>
        </button>
      ) : (
        <button
          key="edge-submit"
          type="submit"
          disabled={status === "submitting"}
          className="focus-ring group absolute top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 text-foreground-mid transition-colors duration-200 hover:text-primary disabled:opacity-60 xl:-right-32 xl:flex"
        >
          <span
            aria-hidden
            className="edge-pulse text-[26px] leading-none transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
            {status === "submitting" ? LEDGER.filing : LEDGER.submit}
          </span>
        </button>
      )}
      </div>

      {/* Below xl the margins vanish, so the bar keeps navigation.
          No rule of its own: the last row's border already closes the
          sheet, a second line here read as a dead divider. */}
      <div className="mt-8 flex flex-wrap items-center gap-4 xl:hidden">
        {step > 0 && (
          <button
            type="button"
            onClick={goBack}
            className="focus-ring min-h-[48px] px-1 text-[15px] text-foreground-mid underline decoration-1 underline-offset-4 transition-colors hover:text-foreground"
          >
            {LEDGER.back}
          </button>
        )}
        {!isLast ? (
          /* The keys matter. Without them React reconciles these two as
             ONE <button> and merely swaps `type`. Advancing from the
             second-to-last leaf then flushes synchronously inside the
             click, the node becomes type="submit" before the browser
             runs the default action, and the form posts early — the
             user never sees the final leaf. Distinct keys force a real
             unmount/mount so the clicked node is gone by then. */
          <button
            key="ledger-next"
            type="button"
            onClick={goNext}
            className="focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-7 text-[15px] font-medium text-white shadow-[0_10px_26px_-14px_rgba(75,40,255,0.7)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.985]"
          >
            {LEDGER.next}
          </button>
        ) : (
          <button
            key="ledger-submit"
            type="submit"
            disabled={status === "submitting"}
            className="focus-ring inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary px-7 text-[15px] font-medium text-white shadow-[0_10px_26px_-14px_rgba(75,40,255,0.7)] transition-all duration-200 hover:bg-primary-dark active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status === "submitting" && (
              <span
                aria-hidden
                className="h-3.5 w-3.5 animate-spin rounded-full border-[1.5px] border-white/35 border-t-white"
              />
            )}
            {status === "submitting" ? LEDGER.filing : LEDGER.submit}
          </button>
        )}
      </div>

      {status === "failure" && (
        <p role="alert" className="mt-4 text-[14px] text-accent-warm">
          {submitError}{" "}
          <a
            href="mailto:growth@tglobal.in"
            className="underline decoration-1 underline-offset-2 hover:text-primary"
          >
            growth@tglobal.in
          </a>
        </p>
      )}
      </div>
    </form>
  );
}

/* ── Row primitives ────────────────────────────────────────────
   The label sits on the rule, the control writes along it, and any
   error is a margin note to the right on desktop (below on mobile).
   Each row carries its line number: tertiary at rest, primary while
   the row is focused, ink once the entry holds a value. */

function RowShell({
  id,
  num,
  label,
  required,
  error,
  filled,
  children,
}: {
  id: string;
  /** Continuous ledger line number ("01"), annotation layer only. */
  num?: string;
  label: string;
  required?: boolean;
  error?: string;
  /** Inks the line number once the entry holds a value. */
  filled?: boolean;
  children: React.ReactNode;
}) {
  return (
    /* The ROW owns the rule and the control writes on it. Giving the
       input its own underline drew two lines a few pixels apart, which
       reads as noise against ruled paper. The rule runs the full width
       including the margin, the way a ledger line does, and inks to
       primary when the row is focused. Rule and annotation colors are
       tuned for the shader backdrop, where border-border ghosted.
       Clicking anywhere in the row, blank margin included, focuses its
       control, so there are no dead spots around the writing line. */
    <motion.div
      variants={ROW_VARIANTS}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (t.closest("input, select, textarea, button, a, label")) return;
        e.currentTarget
          .querySelector<HTMLElement>("input, select, textarea")
          ?.focus();
      }}
      className={`group cursor-text border-b-2 py-6 transition-colors duration-200 lg:grid lg:grid-cols-[minmax(0,1fr)_180px] lg:gap-6 ${
        error
          ? "border-accent-warm"
          : "border-foreground/25 hover:border-foreground/55 focus-within:border-primary"
      }`}
    >
      <div>
        <div className="flex items-baseline gap-3">
          {num && (
            <span
              aria-hidden
              className={`font-mono text-[11px] tabular-nums tracking-[0.14em] transition-colors duration-200 group-focus-within:text-primary ${
                error
                  ? "text-accent-warm"
                  : filled
                    ? "text-foreground"
                    : "text-muted"
              }`}
            >
              {num}
            </span>
          )}
          <label
            htmlFor={id}
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid"
          >
            {label}
            {required && (
              <>
                <span aria-hidden className="ml-1 text-primary">
                  *
                </span>
                <span className="sr-only">(required)</span>
              </>
            )}
          </label>
        </div>
        <div className="mt-3">{children}</div>
      </div>
      {/* The margin. Empty by default: a ledger has room for notes. */}
      <p
        id={`${id}-note`}
        className={`mt-2 self-end font-mono text-[11px] leading-snug lg:mt-0 lg:pb-2 ${
          error ? "text-accent-warm" : "text-transparent"
        }`}
      >
        {error ? `✗ ${error}` : ""}
      </p>
    </motion.div>
  );
}

function Row({
  id,
  num,
  label,
  required,
  error,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
}: {
  id: string;
  num?: string;
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <RowShell
      id={id}
      num={num}
      label={label}
      required={required}
      error={error}
      filled={value.trim() !== ""}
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
        className="min-h-[48px] w-full border-0 bg-transparent px-0 text-[19px] leading-snug text-foreground placeholder:text-tertiary/70 outline-none sm:text-[22px]"
      />
    </RowShell>
  );
}

function SelectRow({
  id,
  num,
  label,
  required,
  error,
  value,
  onChange,
  options,
}: {
  id: string;
  num?: string;
  label: string;
  required?: boolean;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { readonly value: string; readonly label: string }[];
}) {
  return (
    <RowShell
      id={id}
      num={num}
      label={label}
      required={required}
      error={error}
      filled={value !== ""}
    >
      {/* Native select on purpose: the OS picker is better on touch and
          a hand-rolled combobox is an accessibility liability. */}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-note` : undefined}
        className={`min-h-[48px] w-full cursor-pointer border-0 bg-transparent px-0 text-[19px] leading-snug outline-none sm:text-[22px] ${
          value ? "text-foreground" : "text-muted/80"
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

/* ── The filed record ──────────────────────────────────────────
   Not a toast. The submission becomes a stamped entry with a number
   the buyer can quote back at us. */
function FiledRecord({
  form,
  intake,
  reduce,
}: {
  form: FormState;
  intake: string;
  reduce: boolean;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const h = requestAnimationFrame(() => headingRef.current?.focus());
    return () => cancelAnimationFrame(h);
  }, []);

  const filedAt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Kolkata",
      })
        .format(new Date())
        .toUpperCase(),
    [],
  );

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="rounded-[4px] border-[1.5px] border-foreground/70 bg-[#fdfaf4] p-6 sm:p-8"
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-tertiary">
        <dt>Filed</dt>
        <dd className="tabular-nums text-foreground">{filedAt} IST</dd>
        <dt>Intake</dt>
        <dd className="tabular-nums text-foreground">{intake}</dd>
      </dl>

      <h3
        ref={headingRef}
        tabIndex={-1}
        className="display-md mt-6 max-w-[18ch] text-balance outline-none"
      >
        {LEDGER.success.headline}
      </h3>
      <p className="body-lg mt-4 max-w-[46ch] text-muted">
        {LEDGER.success.body.replace("{name}", form.name.split(" ")[0] || "there")}
      </p>

      <ul role="list" className="mt-8 border-t border-border">
        {LEDGER.success.beats.map((b, i) => (
          <li
            key={b.at}
            className="flex items-baseline gap-4 border-b border-border py-3"
          >
            <span
              aria-hidden
              className={`font-mono text-[12px] ${i === 0 ? "text-accent-green-deep" : "text-tertiary"}`}
            >
              {i === 0 ? "✓" : "→"}
            </span>
            <span className="w-16 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] tabular-nums text-foreground-mid">
              {b.at}
            </span>
            <span className="body-sm text-foreground">{b.what}</span>
          </li>
        ))}
      </ul>

      <p className="body-sm mt-6 text-tertiary">
        {LEDGER.success.reply}{" "}
        <a
          href="mailto:growth@tglobal.in"
          className="text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary"
        >
          growth@tglobal.in
        </a>
      </p>
    </motion.div>
  );
}
