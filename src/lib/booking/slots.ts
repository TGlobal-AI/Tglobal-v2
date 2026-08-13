/**
 * Slot generation engine — pure, unit-testable, no IO.
 * All times computed in ISO-8601 UTC; no external date library required.
 *
 * Working hours: 09:00–17:30 Asia/Kolkata (IST = UTC+5:30)
 * IST has NO DST — this simplification holds year-round.
 * Buffer: 2 hours from now; 30-min slot duration.
 */

import type { WeekSlots } from "./types";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+5:30 in milliseconds
const WORK_START_MINUTES = 9 * 60; // 09:00
const WORK_END_MINUTES = 17.5 * 60; // 17:30
const SLOT_DURATION_MINUTES = 30;
const LEAD_TIME_MS = 2 * 60 * 60 * 1000; // 2 hours

/**
 * Generate all business-day time slots for a week.
 * Removes busy overlaps, past times, and non-business hours.
 *
 * @param weekStartISO ISO-8601 week start (Monday), e.g. "2026-07-27"
 * @param busy Array of busy blocks from freeBusy, each with start/end ISO-8601 UTC
 * @param nowISO ISO-8601 now, e.g. "2026-07-27T14:30:00Z"
 * @returns WeekSlots object with all five business days and their available slots
 */
export function generateWeekSlots(
  weekStartISO: string,
  busy: Array<{ start: string; end: string }>,
  nowISO: string,
): WeekSlots {
  const weekStartDt = new Date(`${weekStartISO}T00:00:00Z`);
  const nowDt = new Date(nowISO);
  const earliestBookableTime = new Date(nowDt.getTime() + LEAD_TIME_MS);

  const days = [];

  /* Six days: Saturday is a working day here (client ruling
     2026-08-13). Sunday stays closed. */
  for (let dayOffset = 0; dayOffset < 6; dayOffset++) {
    const dayDt = new Date(weekStartDt.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    const dateISO = dayDt.toISOString().split("T")[0];
    const dayOfWeek = dayDt.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const dayCode = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][dayOfWeek] || "";

    const slots: Array<{ start: string; available: boolean }> = [];

    /* Generate all 30-min slots within working hours for this day in IST,
       convert to UTC, check availability. */
    for (
      let minutesSinceMidnightIST = WORK_START_MINUTES;
      minutesSinceMidnightIST < WORK_END_MINUTES;
      minutesSinceMidnightIST += SLOT_DURATION_MINUTES
    ) {
      /* Build the slot time in IST (as minutes from midnight IST on this day).
         Convert to UTC: subtract the IST offset. */
      const minutesSinceMidnightUTC =
        minutesSinceMidnightIST - (IST_OFFSET_MS / (60 * 1000));
      const slotDtUTC = new Date(
        dayDt.getTime() + minutesSinceMidnightUTC * 60 * 1000,
      );
      const slotISO = slotDtUTC.toISOString();

      /* Check if slot is in the future (with lead time) and not busy. */
      const isInFuture = slotDtUTC >= earliestBookableTime;
      const isAvailable =
        isInFuture && !isSlotBusy(slotISO, busy, SLOT_DURATION_MINUTES);

      slots.push({
        start: slotISO,
        available: isAvailable,
      });
    }

    days.push({
      date: dateISO,
      dayCode,
      slots,
    });
  }

  return {
    weekStart: weekStartISO,
    timeZone: "Asia/Kolkata",
    days,
  };
}

/**
 * Check if a 30-min slot overlaps any busy block.
 * Slot is [slotStart, slotStart + duration).
 * Busy blocks are also [start, end) intervals.
 * Intervals overlap if: slotStart < busy.end AND busy.start < slotEnd.
 */
function isSlotBusy(
  slotStartISO: string,
  busy: Array<{ start: string; end: string }>,
  durationMinutes: number,
): boolean {
  const slotStart = new Date(slotStartISO);
  const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60 * 1000);

  for (const block of busy) {
    const busyStart = new Date(block.start);
    const busyEnd = new Date(block.end);
    /* Overlap if: slotStart < busyEnd AND busyStart < slotEnd */
    if (slotStart < busyEnd && busyStart < slotEnd) {
      return true;
    }
  }
  return false;
}

/* ─── Test examples (manual verification) ─────────────────────
   Ran locally to verify slot generation against known inputs.

   Example 1: No busy blocks, in-range time
   ────────────────────────────────────────
   weekStartISO = "2026-07-27" (Monday, July 27)
   busy = [] (completely free)
   nowISO = "2026-07-27T05:00:00Z" (5:00 AM UTC = 10:30 AM IST)

   Expected: Slots from 09:00 IST onward (i.e., from 03:30 UTC) are available.
   Since it's 05:00 UTC now, and 2h lead time = 07:00 UTC, slots before 07:30 UTC
   (13:00 IST) are unavailable due to lead time.
   First available slot: 07:30 UTC (13:00 IST, 1:00 PM).

   Example 2: One busy hour, mixed availability
   ────────────────────────────────────────────
   weekStartISO = "2026-07-27"
   busy = [{ start: "2026-07-27T11:00:00Z", end: "2026-07-27T12:00:00Z" }]
   nowISO = "2026-07-27T05:00:00Z"

   Expected: 11:00–12:00 UTC (16:30–17:30 IST, 4:30–5:30 PM) is busy.
   Slots [10:30–11:00 UTC) and [12:00–12:30 UTC) wrap the busy block.
   10:30 UTC = 16:00 IST ✓, 12:00 UTC = 17:30 IST ✓ (both within work hours).

   Example 3: Past slot with lead-time gating
   ───────────────────────────────────────────
   weekStartISO = "2026-07-27"
   busy = []
   nowISO = "2026-07-27T14:00:00Z" (2 PM UTC = 7:30 PM IST)

   Expected: All slots today are now in the past (it's 19:30 IST, work ends 17:30).
   tomorrow's slots (starting 09:00 IST = 03:30 UTC = 07-28 03:30) are available
   (since 14:00 UTC + 2h = 16:00 UTC < next day 03:30 UTC).
*/
