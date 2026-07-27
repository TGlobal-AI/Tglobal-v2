"use client";

import { DAYS } from "./processContent";

/* Mobile elevation glyph: a compact 2D stacked-floors drawing at a
   specific day's state. Renders static (no animation), ~64px tall. */

interface DayElevationGlyphProps {
  dayIndex: number;
}

export default function DayElevationGlyph({ dayIndex }: DayElevationGlyphProps) {
  const activeDay = dayIndex;
  const totalFloors = DAYS.length;

  return (
    <svg
      viewBox="0 0 80 64"
      className="h-16 w-20"
      aria-hidden="true"
      style={{ color: "var(--color-foreground)" }}
    >
      {Array.from({ length: totalFloors }).map((_, i) => {
        const isBuilt = i < activeDay;
        const isActive = i === activeDay;
        const isGhost = i > activeDay;

        const y = (totalFloors - i - 1) * 5.5 + 4;

        return (
          <g key={`floor-${i}`}>
            {/* Floor block. */}
            <rect
              x="8"
              y={y}
              width="64"
              height="4"
              stroke="currentColor"
              strokeWidth={isGhost ? 0.5 : 1}
              fill={isActive ? "#efe6ff" : isBuilt ? "none" : "none"}
              opacity={isGhost ? 0.3 : 1}
              strokeDasharray={isGhost ? "2 2" : undefined}
            />

            {/* Active floor highlight. */}
            {isActive && (
              <rect
                x="8"
                y={y}
                width="64"
                height="4"
                fill="#c5baff"
                opacity="0.3"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
