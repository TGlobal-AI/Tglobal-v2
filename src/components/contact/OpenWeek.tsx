"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { OPEN_WEEK } from "./contactContent";
import { getSlots, peekSlots } from "@/lib/booking/slotsCache";
import { useMounted } from "@/lib/useMounted";
import { WeekSlots, BookingResult } from "@/lib/booking/types";

interface OpenWeekProps {
  onBooked?: (clause: string) => void;
  prefillName?: string;
  prefillEmail?: string;
  /** Qualifying answers from the modal's first step, carried into the
      calendar event so the call starts with context already in it. */
  details?: readonly { label: string; value: string }[];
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

export function getNextMonday(referenceDate: Date = new Date()): string {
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

export function detectTimeZone(): string {
  if (typeof window === "undefined") return "Asia/Kolkata"; // SSR default IST
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "Asia/Kolkata";
  }
}

/* A slot is an absolute instant; which DAY it belongs to depends on who
   is looking at it. The API buckets by the host's IST day, so a viewer
   in New York was shown a "MON" column whose first entry was 23:30 —
   Sunday night for them. Re-bucketing by the viewer's own local
   midnight is the fix, and it has to go through Intl rather than
   arithmetic because offsets move with DST. */
function localParts(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    dayKey: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: get("weekday").toUpperCase(),
    dayNum: get("day"),
    hour: Number(get("hour")),
    time: `${get("hour")}:${get("minute")}`,
  };
}

/* Times read as parts of a day, not as rows of a timetable. Boundaries
   are the viewer's, so an overseas visitor sees honestly that our
   working hours land in their small hours. */
const DAYPARTS = [
  { id: "morning", label: "MORNING", holds: (h: number) => h < 12 },
  { id: "afternoon", label: "AFTERNOON", holds: (h: number) => h >= 12 && h < 17 },
  { id: "evening", label: "EVENING", holds: (h: number) => h >= 17 },
] as const;

/* How many times open by default. Six fits the panel without scrolling
   at 48px rows. */
const CURATED_COUNT = 6;

/* Which six. Taking the earliest six offers nothing but mornings — a
   list truncated, not a choice curated. Dealing round-robin across the
   dayparts instead means the opening view always spans the working day,
   so someone who cannot do mornings still sees something usable without
   expanding. Entries keep their register number from the full day, so a
   time never renumbers when the rest is revealed. */
function curate<T extends { hour: number }>(all: readonly T[], count: number): T[] {
  const buckets = DAYPARTS.map((p) => all.filter((s) => p.holds(s.hour)));
  const picked: T[] = [];
  for (let round = 0; picked.length < count; round++) {
    const before = picked.length;
    for (const bucket of buckets) {
      if (picked.length >= count) break;
      const next = bucket[round];
      if (next) picked.push(next);
    }
    if (picked.length === before) break; // every bucket exhausted
  }
  return picked;
}

export default function OpenWeek({
  onBooked,
  prefillName = "",
  prefillEmail = "",
  details,
  embedded = false,
}: OpenWeekProps) {
  const mounted = useMounted();
  /* Start from the prefetched week when the modal already warmed it, so
     the planner paints its first frame with real slots instead of
     flashing the loading state and settling a tick later. Falls back to
     "loading" whenever nothing is cached — on the server, on a cold
     open, or once the 60s window has lapsed. */
  const [state, dispatch] = useReducer(viewReducer, undefined, (): ViewState => {
    const weekStart = getNextMonday();
    const cached = peekSlots(weekStart);
    const body = cached?.ok ? (cached.body as WeekSlots | { code?: string }) : null;
    if (body && !("code" in body) && Array.isArray((body as WeekSlots).days)) {
      return { kind: "idle", weekStart, slots: body as WeekSlots };
    }
    return { kind: "loading", weekStart };
  });
  const [selectedTZ, setSelectedTZ] = useState("Asia/Kolkata");
  const [showTZSelect, setShowTZSelect] = useState(false);
  const [confirmName, setConfirmName] = useState(prefillName);
  const [confirmEmail, setConfirmEmail] = useState(prefillEmail);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  /* The week, re-bucketed into the VIEWER's days. Only bookable slots
     survive: a struck-through row is a row you cannot use, and eighty
     of them is the wall of numbers this redesign exists to remove. */
  const week = useMemo(() => {
    const slots = "slots" in state ? state.slots : null;
    if (!slots || !Array.isArray(slots.days)) return [];

    const byDay = new Map<
      string,
      {
        key: string;
        weekday: string;
        dayNum: string;
        slots: { start: string; hour: number; time: string }[];
      }
    >();

    for (const day of slots.days) {
      if (!Array.isArray(day.slots)) continue;
      for (const slot of day.slots) {
        if (!slot.available) continue;
        const p = localParts(slot.start, selectedTZ);
        let entry = byDay.get(p.dayKey);
        if (!entry) {
          entry = { key: p.dayKey, weekday: p.weekday, dayNum: p.dayNum, slots: [] };
          byDay.set(p.dayKey, entry);
        }
        entry.slots.push({ start: slot.start, hour: p.hour, time: p.time });
      }
    }

    return [...byDay.values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((d) => ({
        ...d,
        slots: d.slots.sort((a, b) => a.start.localeCompare(b.start)),
      }));
  }, [state, selectedTZ]);

  /* Derived, not stored: a changed timezone or week can retire the day
     that was open, and stale state would render an empty ledger. */
  const activeKey =
    pickedDay && week.some((d) => d.key === pickedDay)
      ? pickedDay
      : (week[0]?.key ?? null);
  const activeDay = week.find((d) => d.key === activeKey) ?? null;

  /* Arrow keys move between days: role="tablist" promises this, and
     without it the strip is mouse-only for keyboard and screen-reader
     users. Home/End jump to the first and last bookable day. */
  const onDayStripKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key) || week.length === 0) return;
    e.preventDefault();
    const at = Math.max(0, week.findIndex((d) => d.key === activeKey));
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? week.length - 1
          : e.key === "ArrowLeft"
            ? (at - 1 + week.length) % week.length
            : (at + 1) % week.length;
    const day = week[next];
    if (!day) return;
    setPickedDay(day.key);
    setExpanded(false);
    announceMessage(`${day.weekday} ${day.dayNum}, ${day.slots.length} times free`);
    /* Move focus with the selection, per the tablist pattern. */
    const strip = e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');
    strip[next]?.focus();
  };

  // Detect timezone on mount (SSR-safe: timezone detection requires window)
  useEffect(() => {
    const tz = detectTimeZone();
    /* Canonicalise the legacy alias so the zone picker below can match
       its own option value. */
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedTZ(tz === "Asia/Calcutta" ? "Asia/Kolkata" : tz);
  }, []);

  // Fetch slots when weekStart or selectedTZ changes
  useEffect(() => {
    if (state.kind === "loading") {
      /* `cancelled` rather than AbortController: the request may be a
         SHARED prefetch promise started when the modal opened, and
         aborting it would cancel work this component does not own. */
      let cancelled = false;
      const fetchSlots = async () => {
        try {
          const response = await getSlots(state.weekStart, selectedTZ);
          if (cancelled) return;

          if (!response.ok) {
            const data = response.body as { code?: string };
            if (data?.code === "CONFIG") {
              dispatch({ type: "slots-error" });
              announceMessage("The open week is not available right now. Email growth@tglobal.in");
              return;
            }
            throw new Error(`HTTP ${response.status}`);
          }

          const data = response.body as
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
        } catch {
          if (cancelled) return;
          dispatch({ type: "slots-error" });
          announceMessage(`Failed to load week. Please try again.`);
        }
      };

      fetchSlots();
      return () => {
        cancelled = true;
      };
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
    /* A new week is a new register — reopen it curated. */
    setExpanded(false);
    dispatch({
      type: "navigate-week",
      weekStart: addDays(state.weekStart, -7),
    });
  }

  function handleNextWeek() {
    setExpanded(false);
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
          details,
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
  /* "Asia/Calcutta" is the legacy alias browsers still hand back for
     IST, and raw IANA ids read like config. Show the city and a real
     offset instead, derived rather than hardcoded so every zone in the
     picker is labelled correctly. */
  const displayTZ = (() => {
    const city = (tz.split("/").pop() ?? tz).replace(/_/g, " ");
    const named = city === "Calcutta" ? "Kolkata" : city;
    let offset = "";
    try {
      offset =
        new Intl.DateTimeFormat("en-GB", {
          timeZone: tz,
          timeZoneName: "shortOffset",
        })
          .formatToParts(new Date())
          .find((p) => p.type === "timeZoneName")?.value ?? "";
    } catch {
      offset = "";
    }
    return offset ? `${named.toUpperCase()} · ${offset}` : named.toUpperCase();
  })();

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
            <div className="mt-6 flex items-center justify-between gap-4">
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
            <div className="mt-4 flex items-center gap-3 border-y border-border py-2">
              <p className="font-mono text-sm text-foreground tabular-nums">
                TIMES SHOWN IN {displayTZ}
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

            {/* Day strip. Days you can actually book turn like pages;
                the count is what lets you compare them without opening
                each one. A day with nothing free is simply not here. */}
            {week.length > 0 && (
              <div
                role="tablist"
                aria-label="Choose a day"
                onKeyDown={onDayStripKey}
                className="mt-4 flex gap-2 overflow-x-auto pb-1"
              >
                {week.map((d) => {
                  const active = d.key === activeKey;
                  return (
                    <button
                      key={d.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      /* Roving tabindex: the strip is one stop, arrows
                         move between days (WAI-ARIA tablist pattern). */
                      tabIndex={active ? 0 : -1}
                      onClick={() => { setPickedDay(d.key); setExpanded(false); }}
                      className={`focus-ring flex min-h-[56px] shrink-0 flex-col justify-center border-b-2 px-3 py-2 text-left transition-colors duration-200 ${
                        active
                          ? "border-primary"
                          : "border-border hover:border-foreground/40"
                      }`}
                      style={{ width: "clamp(80px, 20vw, 104px)" }}
                    >
                      <span
                        className={`font-mono text-[11px] font-medium uppercase tracking-[0.16em] ${
                          active ? "text-foreground" : "text-foreground-mid"
                        }`}
                      >
                        {d.weekday} {d.dayNum}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active
                            ? "font-semibold text-primary"
                            : "text-tertiary"
                        }`}
                      >
                        {d.slots.length} free
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* THE HOUR REGISTER.
                A curated opening rather than the whole day: sixteen
                48px rows plus headers need ~1140px and the panel has
                ~694px, so "see everything without scrolling" and the
                48px touch-target law cannot both hold. Showing the
                soonest few fits with nothing hidden — the rest is one
                click away, and the index spine runs 01..N across the
                WHOLE day so a curated row keeps the number it will
                still have once expanded. */}
            {activeDay && (
              <div className="mt-5">
                {(() => {
                  /* Number against the whole day first, so a curated row
                     shows the register number it keeps after expanding. */
                  const all = activeDay.slots.map((s, i) => ({
                    ...s,
                    index: i + 1,
                  }));
                  const visible = expanded ? all : curate(all, CURATED_COUNT);
                  return DAYPARTS.map((part) => {
                    const rows = visible.filter((s) => part.holds(s.hour));
                    if (rows.length === 0) return null;
                    return (
                      <div key={part.id} className="mt-4 first:mt-0">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid">
                          {part.label}
                        </p>
                        {/* One column: a two-column grid left orphan
                            cells and a jagged right edge whenever a
                            daypart held an odd number of slots. */}
                        <div className="mt-2 border-t border-border">
                          {rows.map((s) => {
                            const selected =
                              "slotStart" in state && state.slotStart === s.start;
                            return (
                              <button
                                key={s.start}
                                type="button"
                                onClick={() => handleSelectSlot(s.start)}
                                disabled={
                                  state.kind === "submitting" ||
                                  state.kind === "booked"
                                }
                                aria-current={selected ? "true" : undefined}
                                aria-label={`${s.time}${selected ? ", selected" : ""}`}
                                className={`focus-ring flex min-h-[48px] w-full items-center gap-4 border-b border-dotted border-border pr-2 text-left transition-colors duration-200 disabled:opacity-60 ${
                                  selected
                                    ? "border-l-[3px] border-l-primary bg-primary/[0.04] pl-2 text-primary"
                                    : "border-l-[3px] border-l-transparent pl-2 text-foreground hover:bg-foreground/[0.02] hover:text-primary"
                                }`}
                              >
                                <span
                                  aria-hidden
                                  className={`w-5 shrink-0 text-right font-mono text-[11px] tabular-nums ${
                                    selected ? "text-primary" : "text-muted"
                                  }`}
                                >
                                  {String(s.index).padStart(2, "0")}
                                </span>
                                <span className="font-mono text-[15px] tabular-nums">
                                  {s.time}
                                </span>
                                {/* Never colour alone: selection also
                                    carries a rule, a wash and a word. */}
                                {selected && (
                                  <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
                                    selected
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
                })()}

                {activeDay.slots.length > CURATED_COUNT && (
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                    className="focus-ring mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 border-b border-dotted border-border font-mono text-[11px] uppercase tracking-[0.16em] text-foreground-mid transition-colors duration-200 hover:text-primary"
                  >
                    {expanded
                      ? "Show the soonest only"
                      : `All ${activeDay.slots.length} times`}
                    <span aria-hidden>{expanded ? "↑" : "↓"}</span>
                  </button>
                )}
              </div>
            )}

            {/* Everything taken. Say so plainly rather than showing a
                grid of struck-through rows. */}
            {week.length === 0 && (
              <p className="body-md mt-6 text-muted">
                This week is fully booked. Try the next one.
              </p>
            )}
          </>
        )}

        {/* Confirmation row. Ruled, not boxed: the ledger above sets the
            form language for this step, and a rounded card here read as
            a widget pasted onto the page. */}
        {(state.kind === "slot-selected" || state.kind === "submitting") && (
          <div className="mt-8 flex flex-col gap-5 border-t-2 border-foreground/25 pt-5 sm:flex-row sm:items-end">
            <input
              type="text"
              aria-label="Your name"
              placeholder="Your name"
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              className="min-h-[48px] flex-1 border-0 border-b border-border bg-transparent px-0 text-[17px] text-foreground outline-none transition-colors placeholder:text-tertiary/60 focus:border-primary"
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
              className="min-h-[48px] flex-1 border-0 border-b border-border bg-transparent px-0 text-[17px] text-foreground outline-none transition-colors placeholder:text-tertiary/60 focus:border-primary"
              required
              disabled={state.kind === "submitting"}
            />
            <button
              onClick={handleConfirmBooking}
              className="focus-ring inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-full bg-primary px-7 text-[15px] font-medium text-white transition-all duration-200 hover:bg-primary-dark active:scale-[0.985] disabled:opacity-60"
              disabled={state.kind === "submitting"}
            >
              {state.kind === "submitting" ? "Confirming…" : "Confirm the call"}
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
