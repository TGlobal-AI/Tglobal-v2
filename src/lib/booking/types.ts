/**
 * Booking integration types — Google Calendar API surface.
 * ISO-8601 UTC strings throughout; timezone handling on the client.
 */

/** A single available time slot in ISO-8601 UTC. */
export interface BookingSlot {
  readonly start: string; // ISO-8601 UTC, e.g. "2026-07-29T14:00:00Z"
  readonly end: string; // ISO-8601 UTC
}

/** A week's availability across five business days. */
export interface WeekSlots {
  readonly weekStart: string; // ISO-8601 date, e.g. "2026-07-27"
  readonly timeZone: string; // IANA zone ID, e.g. "Asia/Kolkata"
  readonly days: readonly {
    readonly date: string; // ISO-8601 date, e.g. "2026-07-29"
    readonly dayCode: string; // MON | TUE | WED | THU | FRI
    readonly slots: readonly {
      readonly start: string; // ISO-8601 UTC time
      readonly available: boolean;
    }[];
  }[];
}

/** User's booking request — sent to Web3Forms + Google Calendar API. */
export interface BookingRequest {
  readonly start: string; // ISO-8601 UTC slot start time
  readonly name: string;
  readonly email: string; // work email
  readonly timeZone: string; // client's detected IANA zone
  /** Qualifying answers from step one, written into the event body so
      whoever takes the call has the context without a CRM lookup. */
  readonly details?: readonly BookingDetail[];
}

/** One label/value pair from the intake form. */
export interface BookingDetail {
  readonly label: string;
  readonly value: string;
}

/** Discriminated union: success or typed error. */
export type BookingResult = BookingSuccess | BookingError;

/** Successful booking: event created, calendar invite sent. */
export interface BookingSuccess {
  readonly ok: true;
  readonly eventId: string; // Google Calendar event ID
  readonly start: string; // ISO-8601 UTC, for confirmation display
}

/** Booking failed with a specific, recoverable reason. */
export interface BookingError {
  readonly ok: false;
  readonly code:
    | "SLOT_TAKEN" // double-book race: slot no longer available
    | "INVALID" // validation failed (time in past, bad email, etc.)
    | "CONFIG" // backend config issue (Calendar API down, creds missing)
    | "ERROR"; // unknown/unrecoverable error
  readonly message: string; // user-facing message
}
