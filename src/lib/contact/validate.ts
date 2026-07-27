/**
 * Validation rules shared by the homepage CTA and /contact-us.
 * Lifted verbatim from CTA.tsx so both surfaces reject and accept
 * exactly the same input, with the same wording.
 */

import { findCountry, isValidPhoneForCountry } from "@/lib/countries";

import type { FieldKey, FormMode, FormState } from "./schema";

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidLinkedIn(value: string): boolean {
  /* Lenient — accept any URL-ish string that mentions linkedin.com,
   * with or without a protocol or `www.` prefix. We don't try to
   * validate the slug shape itself; the value goes to a human in
   * the inbox who can sanity-check on their end. */
  const v = value.trim().toLowerCase();
  if (!v) return true;
  return /(^|\/\/|www\.)linkedin\.com\//.test(v);
}

export type FormErrors = Partial<Record<FieldKey, string>>;

/**
 * Returns the error record for the whole form. Callers must use the
 * RETURN VALUE rather than reading error state straight after setting
 * it — state is stale within the same event handler.
 */
export function validateForm(form: FormState, mode: FormMode): FormErrors {
  const next: FormErrors = {};

  if (!form.name.trim()) next.name = "Your name is required";
  if (!form.email.trim()) next.email = "Email is required";
  else if (!isValidEmail(form.email)) next.email = "Please enter a valid email";
  if (!form.company.trim()) next.company = "Company name is required";
  if (!form.role.trim()) next.role = "Role / Title is required";

  if (mode === "project") {
    if (!form.revenue) next.revenue = "Please select a revenue range";
  } else {
    const country = findCountry(form.countryIso);
    if (!form.phone) {
      next.phone = "Phone number is required";
    } else if (!isValidPhoneForCountry(country, form.phone)) {
      next.phone =
        country.minDigits === country.maxDigits
          ? `Please enter a ${country.maxDigits}-digit ${country.name} number`
          : `Please enter a valid ${country.name} number (${country.minDigits}–${country.maxDigits} digits)`;
    }
    if (!form.stage) next.stage = "Please select your stage";
  }

  if (form.linkedin.trim() && !isValidLinkedIn(form.linkedin)) {
    next.linkedin = "Please enter a valid LinkedIn URL";
  }

  return next;
}

/** Validate a single field — used for on-blur checks after first submit. */
export function validateField(
  key: FieldKey,
  form: FormState,
  mode: FormMode,
): string | undefined {
  return validateForm(form, mode)[key];
}
