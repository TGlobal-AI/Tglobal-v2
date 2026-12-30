/* Renders a headline with its single Instrument Serif italic accent
   (DESIGN.md §2.3 accent grammar: one italic run per headline, never
   two). The accent is a substring of the title chosen in the post's
   frontmatter; content/blog loading has already verified it exists. */

const SERIF = { fontFamily: "var(--font-instrument-serif), Georgia, serif" } as const;

export default function AccentTitle({
  title,
  accent,
  accentClassName = "",
}: {
  title: string;
  accent?: string;
  accentClassName?: string;
}) {
  const at = accent ? title.indexOf(accent) : -1;
  if (!accent || at < 0) return <>{title}</>;
  return (
    <>
      {title.slice(0, at)}
      <em className={`font-normal italic ${accentClassName}`} style={SERIF}>
        {accent}
      </em>
      {title.slice(at + accent.length)}
    </>
  );
}
