/**
 * The single source of truth for the enquiry form's shape.
 * ────────────────────────────────────────────────────────────
 * Both the homepage CTA (`src/components/CTA.tsx`) and /contact-us
 * render THIS schema. The field set is deliberately identical on both
 * surfaces: a lead is the same lead wherever it is filed, and the
 * inbox on the other end expects one payload shape.
 *
 * Adding, renaming or removing a field here changes both pages and the
 * email that lands in growth@tglobal.in. Do it deliberately.
 */

export type FormMode = "project" | "startup";

/** Revenue bands, PATH A only. Values are wire values; labels are UI. */
export const REVENUE_OPTIONS = [
  { value: "", label: "Select" },
  { value: "<100", label: "< 100 Cr" },
  { value: "100-1000", label: "100–1,000 Cr" },
  { value: "1000-10000", label: "1,000–10,000 Cr" },
  { value: "10000+", label: "10,000+ Cr" },
] as const;

/** Company stage, PATH B only. */
export const STAGE_OPTIONS = [
  { value: "", label: "Select Stage" },
  { value: "idea", label: "Just an idea, no code yet" },
  { value: "mvp", label: "Building MVP, currently in development" },
  { value: "pilot", label: "In pilot or beta, testing with real users" },
  { value: "live", label: "Product live, in production" },
  { value: "scaling", label: "Scaling, post product-market fit" },
] as const;

/** Free-text ceiling on the optional notes field (PATH A only). */
export const NOTES_MAX = 200;

/**
 * One state shape covers both modes. Shared keys (name, email, company,
 * role, linkedin) survive a mode switch; mode-specific keys are reset by
 * the caller so a founder never submits a revenue band and vice versa.
 *
 * `phone` is stored as bare digits alongside `countryIso` rather than as
 * a formatted string, so switching country can re-format and re-validate
 * without parsing digits back out of display text.
 */
export interface FormState {
  // Shared
  name: string;
  email: string;
  company: string;
  role: string;
  linkedin: string;
  // Project-only
  revenue: string;
  notes: string;
  // Startup-only
  countryIso: string;
  phone: string;
  stage: string;
}

export type FieldKey = keyof FormState;

/** Keys carried across a mode switch. Everything else resets. */
export const SHARED_KEYS = [
  "name",
  "email",
  "company",
  "role",
  "linkedin",
] as const satisfies readonly FieldKey[];

/** The field order each path submits in, used for focus management. */
export const FIELD_ORDER: Record<FormMode, readonly FieldKey[]> = {
  project: ["name", "email", "company", "revenue", "role", "linkedin", "notes"],
  startup: ["name", "email", "company", "stage", "phone", "role", "linkedin"],
};

export function emptyForm(countryIso: string): FormState {
  return {
    name: "",
    email: "",
    company: "",
    role: "",
    linkedin: "",
    revenue: "",
    notes: "",
    countryIso,
    phone: "",
    stage: "",
  };
}

export function labelForRevenue(value: string): string {
  return REVENUE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function labelForStage(value: string): string {
  return STAGE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}
