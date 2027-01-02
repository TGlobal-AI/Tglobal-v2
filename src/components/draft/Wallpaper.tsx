/* Fixed "wallpaper" behind the whole page, like an iOS home screen:
   soft brand-colour fields that drift slowly, so the glass always has
   colour to bend. Pure CSS radial gradients (no blur filter, no WebGL),
   so it costs almost nothing to animate. */

const BLOBS = [
  { c: "#8b6bff", x: "-12%", y: "-18%", s: "62vmax", o: 0.85, d: "0s" },
  { c: "#bd70f6", x: "58%", y: "-10%", s: "52vmax", o: 0.8, d: "-6s" },
  { c: "#ff9a7a", x: "70%", y: "48%", s: "46vmax", o: 0.7, d: "-11s" },
  { c: "#6fa8ff", x: "-10%", y: "55%", s: "50vmax", o: 0.7, d: "-16s" },
  { c: "#4b28ff", x: "30%", y: "78%", s: "44vmax", o: 0.55, d: "-21s" },
] as const;

export default function Wallpaper() {
  return (
    <div aria-hidden className="gw-wallpaper">
      {BLOBS.map((b, i) => (
        <span
          key={i}
          className="gw-blob"
          style={{
            left: b.x,
            top: b.y,
            width: b.s,
            height: b.s,
            opacity: b.o,
            animationDelay: b.d,
            background: `radial-gradient(circle at 50% 50%, ${b.c} 0%, ${b.c}00 68%)`,
          }}
        />
      ))}
      {/* a soft white veil keeps text contrast high without killing colour */}
      <span className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_20%,rgba(255,255,255,0.42),rgba(255,255,255,0.05)_60%,rgba(255,255,255,0.18))]" />
      <span className="gw-grain" />
    </div>
  );
}
