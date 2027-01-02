/* Hand-drawn industry glyphs in the iOS 26 icon style: each one is two
   layers, a frosted back plate (translucent white) and a solid front
   shape, with small cut-outs filled in the icon's own deep colour
   (--ink). The back layer drifts a touch on hover for a parallax feel. */

const W = "rgba(255,255,255,0.97)";
const G = "rgba(255,255,255,0.5)";
const INK = "var(--ink)";

const back = "transition-transform duration-500 ease-out group-hover:-translate-x-[1.5px] group-hover:-translate-y-[1.5px]";
const front = "transition-transform duration-500 ease-out group-hover:translate-x-[0.75px] group-hover:translate-y-[0.75px]";

function Workforce() {
  return (
    <>
      <g className={back}>
        <circle cx="32" cy="15.5" r="6" fill={G} />
        <path d="M21.5 37c0-6.4 4.7-11.5 10.5-11.5S42.5 30.6 42.5 37v1.5a1.5 1.5 0 0 1-1.5 1.5H23a1.5 1.5 0 0 1-1.5-1.5z" fill={G} />
      </g>
      <g className={front}>
        <circle cx="19" cy="18.5" r="7" fill={W} />
        <path d="M6 41c0-7.2 5.8-13 13-13s13 5.8 13 13v.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill={W} />
      </g>
    </>
  );
}

function Mobility() {
  return (
    <>
      <path className={back} d="M13.5 21 17 13.2A3.5 3.5 0 0 1 20.2 11h7.6a3.5 3.5 0 0 1 3.2 2.2L34.5 21z" fill={G} />
      <g className={front}>
        <rect x="6" y="20" width="36" height="13" rx="4.5" fill={W} />
        <rect x="9.5" y="24" width="6" height="3.5" rx="1.75" fill={INK} opacity="0.55" />
        <rect x="32.5" y="24" width="6" height="3.5" rx="1.75" fill={INK} opacity="0.55" />
        <rect x="19" y="25" width="10" height="2" rx="1" fill={INK} opacity="0.3" />
        <circle cx="14" cy="34" r="5" fill={W} stroke={INK} strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="14" cy="34" r="2" fill={INK} opacity="0.6" />
        <circle cx="34" cy="34" r="5" fill={W} stroke={INK} strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="34" cy="34" r="2" fill={INK} opacity="0.6" />
      </g>
    </>
  );
}

function Logistics() {
  return (
    <>
      <path className={back} d="M29 17h6.6a3 3 0 0 1 2.3 1.1l4.4 5.4a3 3 0 0 1 .7 1.9V32a2 2 0 0 1-2 2H29z" fill={G} />
      <g className={front}>
        <rect x="4" y="11" width="26" height="23" rx="3.5" fill={W} />
        <path d="M17 11v9l-2.5-1.6L12 20v-9" fill={INK} opacity="0.35" />
        <path d="M33 20h3.8l3.2 4h-7z" fill={INK} opacity="0.45" />
        <circle cx="12.5" cy="35" r="4.5" fill={W} stroke={INK} strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="12.5" cy="35" r="1.8" fill={INK} opacity="0.6" />
        <circle cx="35" cy="35" r="4.5" fill={W} stroke={INK} strokeOpacity="0.25" strokeWidth="1" />
        <circle cx="35" cy="35" r="1.8" fill={INK} opacity="0.6" />
      </g>
    </>
  );
}

function RealEstate() {
  const win = [
    [12.5, 21], [19.5, 21],
    [12.5, 28], [19.5, 28],
  ];
  return (
    <>
      <g className={back}>
        <rect x="24" y="5" width="18" height="37" rx="2.5" fill={G} />
        {[10, 16, 22, 28].map((y) => (
          <rect key={y} x="33" y={y} width="5" height="3" rx="1" fill={W} opacity="0.7" />
        ))}
      </g>
      <g className={front}>
        <rect x="8" y="15" width="21" height="28" rx="2.5" fill={W} />
        {win.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="5" height="4.5" rx="1" fill={INK} opacity="0.5" />
        ))}
        <rect x="15" y="35" width="7" height="8" rx="1.2" fill={INK} opacity="0.65" />
      </g>
    </>
  );
}

function Retail() {
  return (
    <>
      <path
        className={back}
        d="M17.5 19v-4.5a6.5 6.5 0 0 1 13 0V19"
        fill="none"
        stroke={G}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <g className={front}>
        <path d="M10.2 17h27.6a1.5 1.5 0 0 1 1.5 1.6l-1.6 21.3a3 3 0 0 1-3 2.8H13.3a3 3 0 0 1-3-2.8L8.7 18.6a1.5 1.5 0 0 1 1.5-1.6z" fill={W} />
        <circle cx="17.5" cy="23" r="1.8" fill={INK} opacity="0.55" />
        <circle cx="30.5" cy="23" r="1.8" fill={INK} opacity="0.55" />
        <path d="M17.5 30.5a6.5 6.5 0 0 0 13 0" fill="none" stroke={INK} strokeOpacity="0.45" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </>
  );
}

function Healthcare() {
  return (
    <>
      <path className={back} d="M31 4h6v7h7v6h-7v7h-6v-7h-7v-6h7z" fill={G} />
      <g className={front}>
        <path d="M23 42.5S7 33.6 7 21.6a8.4 8.4 0 0 1 16-3.7 8.4 8.4 0 0 1 16 3.7c0 12-16 20.9-16 20.9z" fill={W} />
        <path
          d="M11.5 26.5h6l2.6-5.2 4.2 10 3-6.2h7.2"
          fill="none"
          stroke={INK}
          strokeOpacity="0.6"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  );
}

function Streaming() {
  return (
    <>
      <g className={back}>
        <rect x="4" y="8" width="40" height="27" rx="5" fill={G} />
        <rect x="17" y="37.5" width="14" height="3.2" rx="1.6" fill={G} />
      </g>
      <g className={front}>
        <circle cx="24" cy="21.5" r="9.5" fill={W} />
        <path d="M21.5 17.2v8.6a.8.8 0 0 0 1.2.7l6.8-4.3a.8.8 0 0 0 0-1.4l-6.8-4.3a.8.8 0 0 0-1.2.7z" fill={INK} opacity="0.75" />
      </g>
    </>
  );
}

function SmartHome() {
  return (
    <>
      <circle className={back} cx="34" cy="13" r="8" fill={G} />
      <g className={front}>
        <path d="M22.3 7.4a2.6 2.6 0 0 1 3.4 0l14.8 12.8c.9.8.3 2.3-.9 2.3H37V39a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V22.5H8.4c-1.2 0-1.8-1.5-.9-2.3z" fill={W} />
        <circle cx="24" cy="35" r="2.2" fill={INK} opacity="0.7" />
        <path d="M19.6 30.6a6.2 6.2 0 0 1 8.8 0" fill="none" stroke={INK} strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M16.2 27.2a11 11 0 0 1 15.6 0" fill="none" stroke={INK} strokeOpacity="0.4" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </>
  );
}

function ClimateTech() {
  return (
    <>
      <circle className={back} cx="16" cy="32" r="11" fill={G} />
      <g className={front}>
        <path d="M41 7C23.5 7 11.5 15.4 11.5 29.4c0 3.4.9 6.3 2.4 8.6C16 27 23.5 20.6 31.5 17.5c-7.2 5-13 11.8-15.8 21.8 2 1.2 4.4 1.8 7.2 1.8C35 41.1 41 28.6 41 7z" fill={W} />
        <path d="M31.5 17.5c-7.2 5-13 11.8-15.8 21.8" fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  );
}

function Construction() {
  return (
    <>
      <rect className={back} x="6" y="38" width="36" height="4.5" rx="2.25" fill={G} />
      <g className={front}>
        <path d="M9.5 31a14.5 14.5 0 0 1 29 0z" fill={W} />
        <rect x="5" y="30" width="38" height="5.5" rx="2.75" fill={W} />
        <rect x="20.5" y="14" width="7" height="16" rx="2.5" fill={INK} opacity="0.3" />
        <rect x="5" y="30" width="38" height="1.6" fill={INK} opacity="0.2" />
      </g>
    </>
  );
}

function Fintech() {
  return (
    <>
      <rect className={back} x="12" y="7" width="32" height="22" rx="4" fill={G} />
      <g className={front}>
        <rect x="4" y="16" width="32" height="23" rx="4" fill={W} />
        <rect x="4" y="21" width="32" height="4.5" fill={INK} opacity="0.55" />
        <rect x="9" y="30" width="8" height="5" rx="1.3" fill={INK} opacity="0.3" />
        <rect x="21" y="32" width="10" height="2" rx="1" fill={INK} opacity="0.25" />
      </g>
    </>
  );
}

function Marketplaces() {
  return (
    <>
      <rect className={back} x="9.5" y="20" width="29" height="22" rx="2.5" fill={G} />
      <g className={front}>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            d={`M${6 + i * 9} 9h9v9a4.5 4.5 0 0 1-9 0z`}
            fill={W}
            opacity={i % 2 ? 0.72 : 1}
          />
        ))}
        <rect x="19.5" y="28" width="9" height="14" rx="1.5" fill={W} />
        <circle cx="26" cy="35.5" r="1" fill={INK} opacity="0.6" />
      </g>
    </>
  );
}

export const INDUSTRY_GLYPHS = {
  workforce: Workforce,
  mobility: Mobility,
  logistics: Logistics,
  realEstate: RealEstate,
  retail: Retail,
  healthcare: Healthcare,
  streaming: Streaming,
  smartHome: SmartHome,
  climate: ClimateTech,
  construction: Construction,
  fintech: Fintech,
  marketplaces: Marketplaces,
} as const;

export type IndustryGlyph = keyof typeof INDUSTRY_GLYPHS;

/** A full app icon: gradient squircle, top light, layered glyph. */
export function IndustryIcon({
  glyph,
  c,
  className = "",
}: {
  glyph: IndustryGlyph;
  c: readonly [string, string];
  className?: string;
}) {
  const Glyph = INDUSTRY_GLYPHS[glyph];
  return (
    <span
      className={`relative grid aspect-square place-items-center overflow-hidden rounded-[24%] ${className}`}
      style={{
        background: `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 100%)`,
        ["--ink" as string]: c[1],
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.55), inset 0 0 0 0.5px rgba(255,255,255,0.35), inset 0 -6px 14px rgba(0,0,0,0.14), 0 1px 1px rgba(14,10,30,0.12), 0 14px 24px -12px rgba(14,10,30,0.55)",
      }}
    >
      {/* soft top light, like the glass icons on iOS */}
      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.38),rgba(255,255,255,0)_60%)]" />
      <svg
        aria-hidden
        viewBox="0 0 48 48"
        className="relative h-[64%] w-[64%] overflow-visible [filter:drop-shadow(0_1.5px_2px_rgba(0,0,0,0.22))]"
      >
        <Glyph />
      </svg>
    </span>
  );
}
