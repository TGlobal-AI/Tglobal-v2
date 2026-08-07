/**
 * The enquiry submit path, shared by the homepage CTA and /contact-us.
 * Lifted from CTA.tsx so both surfaces post an identical payload shape
 * to the same inbox.
 */

import { findCountry, formatPhone } from "@/lib/countries";

import {
  labelForRevenue,
  labelForStage,
  type FormMode,
  type FormState,
} from "./schema";

/* Overridable at build time so the key can be rotated without a source
 * edit. The ?? fallback is the original key so the form keeps working if
 * the env var is missing during a misconfigured deploy — preferable to a
 * silent submit failure for end users. */
const ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "8ca5ba96-be53-4698-bbc8-89b92c007835";
const ENDPOINT = "https://api.web3forms.com/submit";

export const SUBMIT_FALLBACK_MESSAGE =
  "We couldn't send your message. Please try again or email growth@tglobal.in.";

export interface SubmitResult {
  ok: boolean;
  message?: string;
}

/**
 * Posts the enquiry.
 *
 * Web3Forms accepts JSON and FormData. We use FormData because it is a
 * CORS "simple request" — no preflight, and no `Content-Type:
 * application/json` header that would force one. The JSON endpoint's
 * preflight response is missing `Access-Control-Allow-Origin` for some
 * origins (verified from localhost), which makes the browser block the
 * real POST. FormData sidesteps that entirely.
 */
export async function submitEnquiry(
  form: FormState,
  mode: FormMode,
): Promise<SubmitResult> {
  const country = findCountry(form.countryIso);
  const subjectPrefix = mode === "startup" ? "Startup" : "Project";
  const fullPhone =
    mode === "startup"
      ? `${country.dial} ${formatPhone(country, form.phone)}`.trim()
      : "Not provided";

  const shared = {
    access_key: ACCESS_KEY,
    from_name: "TGlobal Website",
    subject: `[${subjectPrefix}] inquiry — ${form.name} (${form.company})`,
    mode,
    name: form.name,
    email: form.email,
    company: form.company,
    role: form.role,
    linkedin: form.linkedin || "Not provided",
    botcheck: "",
  };

  const payload =
    mode === "project"
      ? {
          ...shared,
          revenue: labelForRevenue(form.revenue),
          notes: form.notes || "Not provided",
        }
      : {
          ...shared,
          phone: fullPhone,
          country: country.name,
          stage: labelForStage(form.stage),
        };

  const fd = new FormData();
  for (const [k, v] of Object.entries(payload)) {
    fd.append(k, String(v));
  }

  try {
    const res = await fetch(ENDPOINT, { method: "POST", body: fd });
    /* A 5xx from the endpoint returns an HTML error page; res.json()
       would throw a parse error and the user would see a cryptic
       message. Check status first and fail with the honest fallback. */
    if (!res.ok) {
      return { ok: false, message: SUBMIT_FALLBACK_MESSAGE };
    }
    const data = (await res.json()) as { success?: boolean; message?: string };
    if (data.success) {
      trackLead(mode);
      return { ok: true };
    }
    return { ok: false, message: data.message || "Submission failed" };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : SUBMIT_FALLBACK_MESSAGE,
    };
  }
}

/** GA4 lead event. No-ops when gtag is absent (analytics gated off). */
function trackLead(mode: FormMode): void {
  if (typeof window === "undefined") return;
  const gtag = Reflect.get(window, "gtag") as
    | ((
        command: "event",
        eventName: "generate_lead",
        parameters: { form_type: FormMode },
      ) => void)
    | undefined;
  gtag?.("event", "generate_lead", { form_type: mode });
}
