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
import {
  getHorizon,
  peekHorizon,
  weekStartsFrom,
} from "@/lib/booking/slotsCache";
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

/* The week to open on: THIS one, not the next.
   ─────────────────────────────────────────────────────────────
   The planner used to jump to the following Monday unconditionally —
   on a Wednesday it hid Thursday and Friday even though both were
   still bookable, and someone wanting a call tomorrow had to page
   backwards to find it. Days that have already passed are marked
   unavailable by the API and dropped by the planner, so opening on
   the current week simply shows what is left of it.

   Sunday is the one day with nothing left to show, so it rolls
   forward to the Monday that starts the next week. */
export function getWeekStart(referenceDate: Date = new Date()): string {
  const date = new Date(referenceDate);
  const dayOfWeek = date.getDay(); // 0 = Sunday
  const deltaToMonday = dayOfWeek === 0 ? 1 : 1 - dayOfWeek;
  date.setDate(date.getDate() + deltaToMonday);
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

/* The server refuses bookings more than 28 days out, so four weeks is
   the entire bookable horizon — and a month grid shows exactly that. */
export const HORIZON_WEEKS = 4;

/* Monday-first, matching the working week this business keeps. */
const WEEKDAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

const OPEN_DATE_COUNT_LABEL = (n: number): string =>
  n === 0 ? "No dates open" : n === 1 ? "1 date open" : `${n} dates open`;

export default function OpenWeek({
  onBooked,
  prefillName = "",
  prefillEmail = "",
  details,
  embedded = false,
}: OpenWeekProps) {
  const mounted = useMounted();
  /* Start from the prefetched horizon when the modal already warmed it,
     so the planner paints its first frame with real dates instead of
     flashing the loading state and settling a tick later.

     It peeks the WHOLE horizon, not the first week: peeking one week
     used to satisfy this initialiser, which parked the planner in
     "idle" — and since the horizon fetch only runs from "loading", the
     other three weeks were never requested and the month showed just a
     few open dates. Falls back to "loading" whenever any week is
     missing: on the server, on a cold open, or after the 60s window. */
  const [state, dispatch] = useReducer(viewReducer, undefined, (): ViewState => {
    const weekStart = getWeekStart();
    const cached = peekHorizon(weekStartsFrom(weekStart, HORIZON_WEEKS));
    if (cached && cached.every((r) => r.ok)) {
      const weeks = cached.map((r) => r.body as WeekSlots | { code?: string });
      if (weeks.every((w) => !("code" in w) && Array.isArray((w as WeekSlots).days))) {
        const ws = weeks as WeekSlots[];
        return {
          kind: "idle",
          weekStart,
          slots: { ...ws[0]!, days: ws.flatMap((w) => w.days) },
        };
      }
    }
    return { kind: "loading", weekStart };
  });
  const [selectedTZ, setSelectedTZ] = useState("Asia/Kolkata");
  const [showTZSelect, setShowTZSelect] = useState(false);
  const [confirmName, setConfirmName] = useState(prefillName);
  const [confirmEmail, setConfirmEmail] = useState(prefillEmail);
  const liveRegionRef = useRef<HTMLDivElement>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [monthCursor, setMonthCursor] = useState<string | null>(null);
  const timesRef = useRef<HTMLDivElement>(null);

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
        slots: { start: string; hour: number; time: string; open: boolean }[];
      }
    >();

    for (const day of slots.days) {
      if (!Array.isArray(day.slots)) continue;
      for (const slot of day.slots) {
        /* Unavailable slots are KEPT. Dropping them left a day looking
           like it only ever had four times in it, and the client asked
           why the rest of the timeline was missing — the answer being
           that the past and the booked were silently deleted rather
           than shown as spent. They render greyed and unclickable. */
        const p = localParts(slot.start, selectedTZ);
        let entry = byDay.get(p.dayKey);
        if (!entry) {
          entry = { key: p.dayKey, weekday: p.weekday, dayNum: p.dayNum, slots: [] };
          byDay.set(p.dayKey, entry);
        }
        entry.slots.push({
          start: slot.start,
          hour: p.hour,
          time: p.time,
          open: slot.available,
        });
      }
    }

    return [...byDay.values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((d) => ({
        ...d,
        /* Spelled out for the times heading and the grid's aria-label:
           "14" alone tells a screen-reader user nothing. */
        long: new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        }).format(new Date(`${d.key}T00:00:00Z`)),
        slots: d.slots.sort((a, b) => a.start.localeCompare(b.start)),
        openCount: d.slots.filter((s) => s.open).length,
      }));
  }, [state, selectedTZ]);

  /* Derived, not stored: a changed timezone or week can retire the day
     that was open, and stale state would render an empty ledger. */
  /* The open date: whatever was picked, else the soonest bookable
     one, so the times pane is never empty on arrival. */
  const activeKey =
    selectedDate && week.some((d) => d.key === selectedDate)
      ? selectedDate
      : (week.find((d) => d.openCount > 0)?.key ?? null);
  const activeDay = week.find((d) => d.key === activeKey) ?? null;

  /* Which month the grid is showing. Follows the open date until the
     visitor pages away from it. */
  const cursor =
    monthCursor ??
    (activeKey ? activeKey.slice(0, 7) : state.weekStart.slice(0, 7));
  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${cursor}-01T00:00:00Z`));

  /* Every bookable date, keyed for O(1) lookup while laying out cells. */
  const openByDate = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of week) if (d.openCount > 0) m.set(d.key, d.openCount);
    return m;
  }, [week]);

  /* A calendar month, Monday-first, padded to whole weeks. */
  const monthCells = useMemo(() => {
    const first = new Date(`${cursor}-01T00:00:00Z`);
    const daysInMonth = new Date(
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
    ).getUTCDate();
    const lead = (first.getUTCDay() + 6) % 7; // Monday-first
    const cells: ({ key: string; day: number; open: boolean; count: number; long: string } | null)[] =
      Array.from({ length: lead }, () => null);
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${cursor}-${String(day).padStart(2, "0")}`;
      const count = openByDate.get(key) ?? 0;
      cells.push({
        key,
        day,
        open: count > 0,
        count,
        long: new Intl.DateTimeFormat("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "UTC",
        }).format(new Date(`${key}T00:00:00Z`)),
      });
    }
    return cells;
  }, [cursor, openByDate]);

  /* Paging is bounded by the horizon actually fetched — offering an
     empty December would be a lie about what can be booked. */
  const monthsWithSlots = useMemo(
    () => new Set(week.filter((d) => d.openCount > 0).map((d) => d.key.slice(0, 7))),
    [week],
  );
  const shiftMonth = (delta: number) => {
    const d = new Date(`${cursor}-01T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + delta);
    return d.toISOString().slice(0, 7);
  };
  const canStepMonth = (delta: number) => monthsWithSlots.has(shiftMonth(delta));
  const stepMonth = (delta: number) => {
    if (!canStepMonth(delta)) return;
    setMonthCursor(shiftMonth(delta));
  };

  const visibleSlotCount = activeDay?.slots.length ?? 0;
  useEffect(() => {
    /* After paint: the rows this measures are rendered in the same
       commit, so reading offsetTop synchronously would measure an
       empty list. Keyed on the row COUNT as well as the date, because
       a visitor already in our timezone never changes it — and keying
       only on the timezone meant this fired once, before there was
       anything to scroll, and never again. */
    const raf = requestAnimationFrame(() => {
      const el = timesRef.current;
      if (!el) return;
      const firstOpen = el.querySelector<HTMLElement>("button");
      el.scrollTop = firstOpen
        ? Math.max(0, firstOpen.offsetTop - el.offsetTop - 8)
        : 0;
    });
    return () => cancelAnimationFrame(raf);
    /* `mounted` matters: the component returns a placeholder until
       it is true, so on the very first render this ref is null. For a
       visitor already in our timezone nothing else in this list ever
       changes, and the effect would never run again. */
  }, [activeKey, selectedTZ, visibleSlotCount, mounted]);

  /* True when NONE of this date's times land in the visitor's own
     working day — the Chicago case, where our 09:00 is their 23:30. */
  const unsociable =
    !!activeDay &&
    activeDay.slots.length > 0 &&
    activeDay.slots.every((s) => s.hour < 8 || s.hour >= 20);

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
          /* The whole 28-day booking window, not one week: a month grid
             shows it all at once, and the route answers a week at a
             time. The calls run in parallel and are deduped by the
             cache, so paging months costs nothing already seen. */
          const responses = await getHorizon(
            weekStartsFrom(state.weekStart, HORIZON_WEEKS),
            selectedTZ,
          );
          if (cancelled) return;

          const unconfigured = responses.find(
            (r) => !r.ok || (r.body as { code?: string })?.code === "CONFIG",
          );
          if (unconfigured) {
            const code = (unconfigured.body as { code?: string })?.code;
            if (code !== "CONFIG" && !String(unconfigured.status).startsWith("2")) {
              throw new Error(`HTTP ${unconfigured.status}`);
            }
            dispatch({ type: "slots-error" });
            announceMessage(
              embedded
                ? "The open week is warming up. Email growth@tglobal.in and we will find a time."
                : "The open week is warming up. Email growth@tglobal.in or file the record above."
            );
            return;
          }

          /* Merge every week into one day list. The reducer and the
             viewer-timezone bucketing below both work off `days`, so
             nothing downstream needs to know it came from N calls. */
          const weeks = responses.map((r) => r.body as WeekSlots);
          const merged: WeekSlots = {
            ...weeks[0]!,
            days: weeks.flatMap((w) => (Array.isArray(w.days) ? w.days : [])),
          };
          dispatch({ type: "slots-loaded", slots: merged });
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

            {/* THE MONTH. Two panes on a laptop — dates on the left,
                the chosen day's times on the right — which is the shape
                every visitor already knows from Calendly and Google's
                appointment pages. Stacked on a phone. The times pane
                stays empty until a date is picked, so the two never
                compete for the same room; that emptiness is the whole
                reason this fits where a full calendar did not. */}
            <div className="mt-5 grid gap-6 sm:grid-cols-[7fr_3fr] sm:gap-8">
              <div>
                {/* Month header */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => stepMonth(-1)}
                    disabled={!canStepMonth(-1)}
                    aria-label="Previous month"
                    className="focus-ring flex h-11 w-11 items-center justify-center rounded-full text-foreground-mid transition-colors hover:text-foreground disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <p className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-foreground">
                    {monthLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => stepMonth(1)}
                    disabled={!canStepMonth(1)}
                    aria-label="Next month"
                    className="focus-ring flex h-11 w-11 items-center justify-center rounded-full text-foreground-mid transition-colors hover:text-foreground disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Weekday headings */}
                <div className="mt-3 grid grid-cols-7 gap-1">
                  {WEEKDAY_LABELS.map((d, i) => (
                    <div
                      key={`${d}-${i}`}
                      aria-hidden
                      className="pb-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-tertiary"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Dates */}
                <div
                  role="grid"
                  aria-label={`Dates in ${monthLabel}`}
                  className="mt-1 grid grid-cols-7 gap-1"
                >
                  {monthCells.map((cell, i) =>
                    cell === null ? (
                      <div key={`pad-${i}`} aria-hidden />
                    ) : (
                      <button
                        key={cell.key}
                        type="button"
                        role="gridcell"
                        disabled={!cell.open}
                        aria-selected={cell.key === selectedDate}
                        aria-label={`${cell.long}${cell.open ? `, ${cell.count} times free` : ", no times"}`}
                        onClick={() => setSelectedDate(cell.key)}
                        className={`focus-ring relative flex h-11 w-full items-center justify-center rounded-[3px] font-mono text-[15px] tabular-nums transition-colors duration-150 ${
                          cell.key === selectedDate
                            ? "bg-primary text-white"
                            : cell.open
                              ? "text-foreground hover:bg-foreground/[0.06]"
                              : "cursor-not-allowed text-tertiary/45"
                        }`}
                      >
                        {cell.day}
                        {/* A dot, not a colour, carries availability —
                            colour alone is never the only signal. */}
                        {cell.open && cell.key !== selectedDate && (
                          <span
                            aria-hidden
                            className="absolute bottom-1 h-[3px] w-[3px] rounded-full bg-primary"
                          />
                        )}
                      </button>
                    ),
                  )}
                </div>

                <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-tertiary">
                  {OPEN_DATE_COUNT_LABEL(week.filter((d) => d.openCount > 0).length)}
                </p>
              </div>

              {/* ── Times for the chosen date ── */}
              <div className="min-w-0">
                {!activeDay ? (
                  <p className="body-md text-muted">
                    Pick a date to see the times.
                  </p>
                ) : (
                  <>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-foreground-mid">
                      {activeDay.long}
                    </p>
                    {/* Honest about whose working day this is. A visitor
                        in Chicago is offered nothing but their small
                        hours, and saying so plainly beats letting them
                        book 01:00 and not turn up. */}
                    {unsociable && (
                      <p className="body-sm mt-2 text-tertiary">
                        These are our working hours in India, so they fall
                        outside yours. Prefer a time in your day?{" "}
                        <a
                          href="mailto:growth@tglobal.in?subject=Call%20outside%20India%20hours"
                          className="text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary"
                        >
                          Ask us
                        </a>
                        .
                      </p>
                    )}
                    <div
                      ref={timesRef}
                      className="mt-3 max-h-[46svh] overflow-y-auto overscroll-contain border-t border-border pr-1"
                    >
                      {activeDay.slots.map((s) => {
                        const selected =
                          "slotStart" in state && state.slotStart === s.start;
                        /* Spent time stays on the page, greyed: the day
                           reads as a whole working day with part of it
                           gone, instead of a short list with no
                           explanation for what is missing. */
                        if (!s.open) {
                          return (
                            <div
                              key={s.start}
                              aria-hidden
                              className="flex min-h-[44px] w-full items-center border-b border-border/60 px-3 font-mono text-[15px] tabular-nums text-tertiary/45 line-through"
                            >
                              {s.time}
                            </div>
                          );
                        }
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
                            className={`focus-ring flex min-h-[48px] w-full items-center justify-between gap-2 border-b border-border px-3 text-left transition-colors duration-150 disabled:opacity-60 ${
                              selected
                                ? "bg-primary text-white"
                                : "text-foreground hover:bg-foreground/[0.05]"
                            }`}
                          >
                            <span className="font-mono text-[15px] tabular-nums">
                              {s.time}
                            </span>
                            {selected && (
                              <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Nothing bookable anywhere in the window. */}
            {week.length === 0 && (
              <p className="body-md mt-6 text-muted">
                Every time in the next four weeks is taken. Email{" "}
                <a
                  href="mailto:growth@tglobal.in"
                  className="text-foreground underline decoration-1 underline-offset-2 transition-colors hover:text-primary"
                >
                  growth@tglobal.in
                </a>{" "}
                and we will find one.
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
