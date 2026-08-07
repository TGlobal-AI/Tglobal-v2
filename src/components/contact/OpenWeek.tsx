"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { OPEN_WEEK } from "./contactContent";
import { useMounted } from "@/lib/useMounted";
import { WeekSlots, BookingResult } from "@/lib/booking/types";

interface OpenWeekProps {
  onBooked?: (clause: string) => void;
  prefillName?: string;
  prefillEmail?: string;
  /**
   * Inside the booking modal the planner is a STEP, not a section:
   * no viewport-height stage, no page shell, no section headline
   * (the modal supplies its own). The planner body is identical.
   */
  embedded?: boolean;
}

type ViewState =
  | { kind: "idle"; weekStart: string; slots: WeekSlots | null }
  | { kind: "loading"; weekStart: string }
  | { kind: "slot-selected"; weekStart: string; slots: WeekSlots; slotStart: string }
  | { kind: "submitting"; weekStart: string; slots: WeekSlots; slotStart: string }
  | { kind: "booked"; weekStart: string; slots: WeekSlots; clause: string }
  | { kind: "race-error"; weekStart: string };

interface ViewAction {
  type:
    | "navigate-week"
    | "load-slots"
    | "slots-loaded"
    | "slots-error"
    | "select-slot"
    | "deselect-slot"
    | "submit-booking"
    | "booking-success"
    | "booking-race-error"
    | "retry-fetch";
  weekStart?: string;
  slots?: WeekSlots;
  slotStart?: string;
  clause?: string;
}

function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case "navigate-week":
      if (!action.weekStart) return state;
      return { kind: "loading", weekStart: action.weekStart };

    case "load-slots":
      return { kind: "loading", weekStart: state.weekStart };

    case "slots-loaded":
      if (!action.slots) return state;
      return { kind: "idle", weekStart: state.weekStart, slots: action.slots };

    case "slots-error":
      return { kind: "idle", weekStart: state.weekStart, slots: null };

    case "select-slot":
      if (state.kind !== "idle" || !state.slots || !action.slotStart) return state;
      return {
        kind: "slot-selected",
        weekStart: state.weekStart,
        slots: state.slots,
        slotStart: action.slotStart,
      };

    case "deselect-slot":
      if (state.kind !== "slot-selected") return state;
      return { kind: "idle", weekStart: state.weekStart, slots: state.slots };

    case "submit-booking":
      if (state.kind !== "slot-selected") return state;
      return {
        kind: "submitting",
        weekStart: state.weekStart,
        slots: state.slots,
        slotStart: state.slotStart,
      };

    case "booking-success":
      if (state.kind !== "submitting" || !action.clause) return state;
      return {
        kind: "booked",
        weekStart: state.weekStart,
        slots: state.slots,
        clause: action.clause,
      };

    case "booking-race-error":
      return { kind: "race-error", weekStart: state.weekStart };

    case "retry-fetch":
      if (!action.weekStart) return state;
      return { kind: "loading", weekStart: action.weekStart };

    default:
      return state;
  }
}

function getNextMonday(referenceDate: Date = new Date()): string {
  const date = new Date(referenceDate);
  const dayOfWeek = date.getDay();
  const daysUntilMonday = dayOfWeek === 1 ? 7 : (1 + 7 - dayOfWeek) % 7 || 7;
  date.setDate(date.getDate() + daysUntilMonday);
  return date.toISOString().split("T")[0];
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split("T")[0];
}

function isToday(dateStr: string, now: Date): boolean {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const date = new Date(dateStr + "T00:00:00Z");
  date.setUTCHours(0, 0, 0, 0);
  return date.getTime() === today.getTime();
}

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-");
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
  const formatter = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return formatter.format(date);
}

function formatTimeInTZ(isoUTC: string, tz: string): string {
  try {
    const date = new Date(isoUTC);
    const formatter = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: tz,
      hour12: false,
    });
    return formatter.format(date);
  } catch {
    // Fallback to ISO time if TZ is invalid
    return isoUTC.split("T")[1].slice(0, 5);
  }
}

function detectTimeZone(): string {
  if (typeof window === "undefined") return "Asia/Kolkata"; // SSR default IST
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Asia/Kolkata";
  }
}

export default function OpenWeek({
  onBooked,
  prefillName = "",
  prefillEmail = "",
  embedded = false,
}: OpenWeekProps) {
  const mounted = useMounted();
  const [state, dispatch] = useReducer(viewReducer, {
    kind: "loading",
    weekStart: getNextMonday(),
  });
  const [selectedTZ, setSelectedTZ] = useState("Asia/Kolkata");
  const [showTZSelect, setShowTZSelect] = useState(false);
  const [confirmName, setConfirmName] = useState(prefillName);
  const [confirmEmail, setConfirmEmail] = useState(prefillEmail);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const now = new Date();

  // Detect timezone on mount (SSR-safe: timezone detection requires window)
  useEffect(() => {
    const tz = detectTimeZone();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedTZ(tz);
  }, []);

  // Fetch slots when weekStart or selectedTZ changes
  useEffect(() => {
    if (state.kind === "loading") {
      const controller = new AbortController();
      const fetchSlots = async () => {
        try {
          const response = await fetch(
            `/api/booking/slots?weekStart=${state.weekStart}&tz=${encodeURIComponent(selectedTZ)}`,
            { signal: controller.signal }
          );

          if (!response.ok) {
            const data = await response.json();
            if (data.code === "CONFIG") {
              dispatch({ type: "slots-error" });
              announceMessage("The open week is not available right now. Email growth@tglobal.in");
              return;
            }
            throw new Error(`HTTP ${response.status}`);
          }

          const data = (await response.json()) as
            | WeekSlots
            | { code: string; message?: string };
          // The slots route answers 200 with { code: "CONFIG" } when the
          // Google Calendar env isn't set up yet — a valid pre-launch state,
          // not week data. Shape-check before treating it as WeekSlots.
          if ("code" in data) {
            dispatch({ type: "slots-error" });
            announceMessage(
              embedded
                ? "The open week is warming up. Email growth@tglobal.in and we will find a time."
                : "The open week is warming up. Email growth@tglobal.in or file the record above."
            );
            return;
          }
          dispatch({ type: "slots-loaded", slots: data });
        } catch (err) {
          if (!(err instanceof Error) || err.name !== "AbortError") {
            dispatch({ type: "slots-error" });
            announceMessage(`Failed to load week. Please try again.`);
          }
        }
      };

      fetchSlots();
      return () => controller.abort();
    }
  }, [state.kind, state.weekStart, selectedTZ]);

  // Announce week changes
  useEffect(() => {
    if (state.kind !== "loading" && state.kind !== "booked") {
      const weekDate = new Date(state.weekStart + "T00:00:00Z");
      const weekEnd = new Date(weekDate);
      weekEnd.setUTCDate(weekEnd.getUTCDate() + 4);
      announceMessage(
        `Week of ${weekDate.toLocaleDateString()} showing. ${
          state.kind === "slot-selected" ? "Slot selected. Confirm to book." : ""
        }`
      );
    }
  }, [state.weekStart, state.kind]);

  function announceMessage(msg: string) {
    if (liveRegionRef.current) {
      liveRegionRef.current.textContent = msg;
    }
  }

  function handlePrevWeek() {
    dispatch({
      type: "navigate-week",
      weekStart: addDays(state.weekStart, -7),
    });
  }

  function handleNextWeek() {
    dispatch({
      type: "navigate-week",
      weekStart: addDays(state.weekStart, 7),
    });
  }

  function handleSelectSlot(slotStart: string) {
    if (state.kind === "idle") {
      dispatch({ type: "select-slot", slotStart });
      const [date] = slotStart.split("T");
      announceMessage(`${formatDate(date)}, ${formatTimeInTZ(slotStart, selectedTZ)} selected.`);
    }
  }

  async function handleConfirmBooking() {
    if (state.kind !== "slot-selected") return;

    if (!confirmName.trim() || !confirmEmail.trim()) {
      announceMessage("Name and email are required.");
      return;
    }

    dispatch({ type: "submit-booking" });

    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: state.slotStart,
          name: confirmName.trim(),
          email: confirmEmail.trim(),
          timeZone: selectedTZ,
        }),
      });

      const result: BookingResult = await response.json();

      if (result.ok) {
        const [date] = state.slotStart.split("T");
        const timeStr = formatTimeInTZ(state.slotStart, selectedTZ);
        const dateStr = formatDate(date);
        const dayCode = new Date(date + "T00:00:00Z").toLocaleDateString("en-US", {
          weekday: "short",
        });
        const clause = `First call: ${dayCode.toUpperCase()} ${date.split("-")[2]} ${date.split("-")[1]}, ${timeStr} ${selectedTZ === "Asia/Kolkata" ? "IST" : "your timezone"} . Calendar invite sent.`;
        dispatch({ type: "booking-success", clause });
        onBooked?.(clause);
        announceMessage(`Booked: ${dateStr} at ${timeStr}. Calendar invite sent.`);
      } else if (result.code === "SLOT_TAKEN") {
        dispatch({ type: "booking-race-error" });
        dispatch({ type: "load-slots", weekStart: state.weekStart });
        announceMessage(OPEN_WEEK.raceMessage);
      } else {
        announceMessage(result.message || "Booking failed. Please try again.");
        dispatch({ type: "deselect-slot" });
      }
    } catch {
      announceMessage("Booking failed. Please try again.");
      dispatch({ type: "deselect-slot" });
    }
  }

  const tz = selectedTZ;
  const displayTZ =
    tz === "Asia/Kolkata" ? "IST (UTC+5:30)" : tz.replace(/_/g, " ");

  // Render nothing until mounted (SSR)
  if (!mounted) {
    return <div className="h-96" />;
  }

  const Wrapper = embedded ? "div" : "section";
  return (
    <Wrapper
      aria-labelledby={embedded ? undefined : "open-week-heading"}
      className={embedded ? "" : "flex min-h-svh items-center"}
    >
      <div className={embedded ? "w-full" : "site-shell section-pad w-full"}>
        {/* Live region for announcements */}
        <div
          ref={liveRegionRef}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />

        {/* Header. Section eyebrow off per the contact-page minimal
            ruling; the whole header is off when embedded, because the
            modal already supplies its own headline and lede. */}
        {!embedded && (
        <h2
          id="open-week-heading"
          className="display-lg mx-auto max-w-[32ch] text-balance text-center"
        >
          {OPEN_WEEK.headlineParts[0]}
          <span
            className="italic text-primary"
            style={{
              fontFamily: "var(--font-instrument-serif), Georgia, serif",
            }}
          >
            {OPEN_WEEK.accentWord}
          </span>
          {OPEN_WEEK.headlineParts[1]}
        </h2>

        )}
        {!embedded && (
        <p className="body-lg mx-auto mt-4 max-w-[52ch] text-balance text-center text-muted">
          {OPEN_WEEK.lede}
        </p>
        )}

        {/* Booking unavailable — the planner still renders as a real
            artifact (ruled week, dated columns, empty slot rules) so the
            section reads as a closed ledger rather than a void. No fake
            times: the rules are blank because nothing is bookable yet. */}
        {state.kind === "idle" && !state.slots && (
          <div className="mt-8">
            <div
              aria-hidden
              className="grid grid-cols-5 gap-2 border-y border-border py-4 sm:gap-3 lg:gap-4"
            >
              {Array.from({ length: 5 }).map((_, i) => {
                const d = new Date(`${state.weekStart}T00:00:00Z`);
                d.setUTCDate(d.getUTCDate() + i);
                const code = ["MON", "TUE", "WED", "THU", "FRI"][i];
                return (
                  <div key={code} className="flex flex-col gap-2 p-3">
                    <div className="flex flex-col gap-1">
                      <p className="font-mono text-xs font-medium uppercase text-foreground-mid">
                        {code}
                      </p>
                      <div className="rounded border border-border px-2 py-1">
                        <p className="font-mono text-xs font-medium tabular-nums text-foreground">
                          {String(d.getUTCDate()).padStart(2, "0")}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      {Array.from({ length: 4 }).map((__, j) => (
                        <div
                          key={j}
                          className="border-b border-dotted border-border py-2 opacity-45"
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="body-md mt-4 text-muted">
              The open week is warming up. Email{" "}
              <a
                href="mailto:growth@tglobal.in"
                className="text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary focus-visible:text-primary"
              >
                growth@tglobal.in
              </a>{" "}
              {embedded ? "and we will find a time." : "or file the record above."}
            </p>
          </div>
        )}

        {/* Week planner */}
        {((state.kind === "idle" && state.slots) ||
          state.kind === "slot-selected" ||
          state.kind === "submitting" ||
          state.kind === "booked") && (
          <>
            {/* Week navigation */}
            <div className="mt-8 flex items-center justify-between gap-4">
              <button
                onClick={handlePrevWeek}
                disabled={false}
                className="focus-ring rounded-full p-2 hover:bg-surface disabled:opacity-50"
                aria-label="Previous week"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <p className="text-center font-mono text-sm font-medium text-foreground tabular-nums">
                WEEK OF{" "}
                {new Date(state.weekStart + "T00:00:00Z").toLocaleDateString("en-US", {
                  month: "2-digit",
                  day: "2-digit",
                })}
              </p>

              <button
                onClick={handleNextWeek}
                disabled={false}
                className="focus-ring rounded-full p-2 hover:bg-surface disabled:opacity-50"
                aria-label="Next week"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Timezone row */}
            <div className="mt-6 flex items-center gap-3 border-y border-border py-3">
              <p className="font-mono text-sm text-foreground tabular-nums">
                {displayTZ} · DETECTED
              </p>
              <button
                onClick={() => setShowTZSelect(!showTZSelect)}
                className="focus-ring font-mono text-sm text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary hover:decoration-2"
              >
                CHANGE
              </button>

              {showTZSelect && (
                <select
                  value={selectedTZ}
                  onChange={(e) => {
                    setSelectedTZ(e.target.value);
                    setShowTZSelect(false);
                    dispatch({ type: "load-slots" });
                  }}
                  className="font-mono text-sm"
                >
                  <option value="Asia/Kolkata">IST (UTC+5:30)</option>
                  <option value="America/New_York">EST (UTC-5)</option>
                  <option value="America/Chicago">CST (UTC-6)</option>
                  <option value="America/Denver">MST (UTC-7)</option>
                  <option value="America/Los_Angeles">PST (UTC-8)</option>
                  <option value="Europe/London">GMT (UTC+0)</option>
                  <option value="Europe/Paris">CET (UTC+1)</option>
                  <option value="Asia/Singapore">SGT (UTC+8)</option>
                  <option value="Australia/Sydney">AEDT (UTC+11)</option>
                </select>
              )}
            </div>

            {/* Week grid */}
            <div className="mt-6 grid grid-cols-5 gap-2 sm:gap-3 lg:gap-4">
              {(() => {
                const slots = "slots" in state ? state.slots : null;
                // Defensive: never trust the shape at render time — a
                // malformed payload must degrade to the empty grid, not crash.
                if (!slots || !Array.isArray(slots.days)) return null;
                return slots.days.map((day: typeof slots.days[0]) => {
                  const todayBg = isToday(day.date, now)
                    ? "bg-opacity-25 bg-[#f5ddd4]"
                    : "";

                  return (
                    <div key={day.date} className={`flex flex-col gap-2 ${todayBg} p-3`}>
                      {/* Day header */}
                      <div className="flex flex-col gap-1">
                        <p className="font-mono text-xs font-medium uppercase text-foreground-mid">
                          {day.dayCode}
                        </p>
                        <div className="rounded border border-border px-2 py-1">
                          <p className="font-mono text-xs font-medium text-foreground tabular-nums">
                            {day.date.split("-")[2]}
                          </p>
                        </div>
                      </div>

                      {/* Loading state — never shown here since we gate on loaded state */}

                      {/* Slots */}
                      <div className="flex flex-col gap-1">
                        {day.slots.map((slot: typeof day.slots[0]) => {
                          const isSelected =
                            ("slotStart" in state && state.slotStart === slot.start);

                            if (!slot.available) {
                              return (
                                <div
                                  key={slot.start}
                                  className="font-mono text-xs text-tertiary line-through border-b border-dotted border-border py-2"
                                >
                                  {formatTimeInTZ(slot.start, selectedTZ)}
                                </div>
                              );
                            }

                          return (
                            <button
                              key={slot.start}
                              onClick={() => handleSelectSlot(slot.start)}
                              disabled={state.kind === "submitting" || state.kind === "booked"}
                              className={`font-mono text-xs py-2 px-1 border-b border-dotted border-border text-left transition-all ${
                                isSelected
                                  ? "border-primary border-solid border-[1.5px] text-primary"
                                  : "text-foreground hover:border-primary hover:border-[1.5px] hover:text-primary focus-ring"
                              }`}
                            >
                              {formatTimeInTZ(slot.start, selectedTZ)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </>
        )}

        {/* Confirmation row */}
        {(state.kind === "slot-selected" || state.kind === "submitting") && (
          <div className="mt-8 flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-end">
            <input
              type="text"
              aria-label="Your name"
              placeholder="Your name"
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              className="flex-1 rounded border border-border px-3 py-2 font-mono text-sm"
              minLength={2}
              required
              disabled={state.kind === "submitting"}
            />
            <input
              type="email"
              aria-label="Work email"
              placeholder="Work email"
              value={confirmEmail}
              onChange={(e) => setConfirmEmail(e.target.value)}
              className="flex-1 rounded border border-border px-3 py-2 font-mono text-sm"
              required
              disabled={state.kind === "submitting"}
            />
            <button
              onClick={handleConfirmBooking}
              className="pill pill-primary h-12 min-w-max"
              disabled={state.kind === "submitting"}
            >
              {state.kind === "submitting" ? "Confirming..." : "Confirm the call"}
            </button>
          </div>
        )}

        {/* Booked state */}
        {state.kind === "booked" && (
          <div className="mt-8 flex items-center gap-3 rounded-lg border border-accent-green-deep bg-white p-4">
            <span className="process-seal inline-block rounded-[4px] border-[1.5px] border-accent-green-deep px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-green-deep">
              {OPEN_WEEK.bookedStampPrefix}
            </span>
            <p className="font-mono text-sm text-foreground">{state.clause}</p>
          </div>
        )}

        {/* Race error state */}
        {state.kind === "race-error" && (
          <div className="mt-8 flex items-center gap-3 rounded-lg border border-accent-warm bg-white p-4">
            <p className="font-mono text-sm text-foreground">
              {OPEN_WEEK.raceMessage}
            </p>
          </div>
        )}
      </div>
    </Wrapper>
  );
}
