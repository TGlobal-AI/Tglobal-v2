"use client";

import { useEffect } from "react";

import {
  armScrollGovernor,
  disarmScrollGovernor,
} from "./SmoothScrollProvider";

/* Arms the site-wide scroll-speed governor while mounted: however hard
   the flick, the page pans at a readable pace so scrubbed sections are
   seen, not skipped. Mount once per page that wants heavy scroll
   (/contact-us, /process). Arm-counted in the provider, so overlapping
   route transitions between two governed pages never disarm it. */
export default function ScrollGovernor({
  limit = 2000,
}: {
  /** Max scroll speed in px/second, before the wheel multiplier. */
  limit?: number;
}) {
  useEffect(() => {
    armScrollGovernor(limit);
    return () => disarmScrollGovernor();
  }, [limit]);

  return null;
}
