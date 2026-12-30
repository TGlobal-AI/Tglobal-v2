import { ImageResponse } from "next/og";

/* Shared share-card renderer for /blog and /blog/[slug]. Same visual
   family as work/opengraph-image.tsx: paper → lavender wash, two blurred
   brand orbs, logo top-left, mono kicker top-right, headline with its
   one serif-italic accent, mono footer line. */

export const OG_SIZE = { width: 1200, height: 630 } as const;

const BRAND = "#4B28FF";
const BRAND_SOFT = "#7358fd";
const INK = "#0A0A14";
const PAPER = "#FFFFFF";
const LAVENDER = "#F6F1FF";

const LOGO_PATH =
  "M7.67969 0C7.85641 5.28913e-06 8 0.143585 8 0.320312V6.80371C8.14783 7.05535 8.31099 7.29724 8.48535 7.47852C8.66843 7.66878 8.91202 7.84328 9.16699 8H14.8789C15.1339 7.84327 15.3775 7.66878 15.5605 7.47852C15.7169 7.31599 15.8643 7.10485 16 6.88184V0.320312C16 0.143581 16.1436 0 16.3203 0H39.6797C39.8564 5.28913e-06 40 0.143585 40 0.320312V7.67969C40 7.85642 39.8564 7.99999 39.6797 8H16.8486C16.684 8.10626 16.5313 8.21542 16.4092 8.32715C16.2613 8.46245 16.1248 8.62834 16 8.80664V31.0596C16.1038 31.2149 16.2114 31.3602 16.3252 31.4785C16.5083 31.6688 16.7519 31.8433 17.0068 32H31.6797C31.8564 32 32 32.1436 32 32.3203V39.6797C32 39.8564 31.8564 40 31.6797 40H16.3203C16.1436 40 16 39.8564 16 39.6797V32.9824C15.8459 32.7386 15.6718 32.5058 15.4766 32.3271C15.3545 32.2154 15.2017 32.1062 15.0371 32H8.32031C8.14358 32 8 31.8564 8 31.6797V8.74121C7.8879 8.58778 7.76643 8.44586 7.63672 8.32715C7.51447 8.21531 7.36112 8.10635 7.19629 8H0.320312C0.143581 8 0 7.85642 0 7.67969V0.320312C0 0.143581 0.143581 0 0.320312 0H7.67969ZM39.6797 16C39.8564 16 40 16.1436 40 16.3203V23.6797C40 23.8564 39.8564 24 39.6797 24H32.3203C32.1436 24 32 23.8564 32 23.6797V16.3203C32 16.1436 32.1436 16 32.3203 16H39.6797Z";

export function renderBlogOg({
  kicker,
  title,
  accent,
  footer,
}: {
  kicker: string;
  title: string;
  accent?: string;
  footer: string;
}) {
  const at = accent ? title.indexOf(accent) : -1;
  const before = at >= 0 ? title.slice(0, at) : title;
  const after = at >= 0 && accent ? title.slice(at + accent.length) : "";
  /* Long titles step down so they never clip at three lines. */
  const fontSize = title.length > 70 ? 56 : title.length > 45 ? 68 : 84;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: `linear-gradient(135deg, ${PAPER} 0%, ${LAVENDER} 100%)`,
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
          padding: "72px 80px",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -120,
            width: 480,
            height: 480,
            borderRadius: 9999,
            background: BRAND,
            filter: "blur(160px)",
            opacity: 0.38,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -100,
            left: -100,
            width: 360,
            height: 360,
            borderRadius: 9999,
            background: BRAND_SOFT,
            filter: "blur(140px)",
            opacity: 0.26,
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <svg width={48} height={48} viewBox="0 0 40 40" fill="none">
              <path d={LOGO_PATH} fill={INK} />
            </svg>
            <div style={{ display: "flex", fontSize: 42, fontWeight: 600, color: INK, letterSpacing: "-0.04em", lineHeight: 1 }}>
              tglobal
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 500,
              color: INK,
              opacity: 0.55,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              fontFamily: "ui-monospace, Menlo, monospace",
            }}
          >
            {kicker}
          </div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              fontSize,
              fontWeight: 500,
              color: INK,
              letterSpacing: "-0.045em",
              lineHeight: 1.08,
              maxWidth: 1000,
            }}
          >
            {before ? <span style={{ whiteSpace: "pre-wrap" }}>{before}</span> : null}
            {at >= 0 ? (
              <span
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                  color: BRAND,
                  letterSpacing: "-0.03em",
                  whiteSpace: "pre-wrap",
                }}
              >
                {accent}
              </span>
            ) : null}
            {after ? <span style={{ whiteSpace: "pre-wrap" }}>{after}</span> : null}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 20,
            color: INK,
            opacity: 0.6,
            fontFamily: "ui-monospace, Menlo, monospace",
            letterSpacing: "0.04em",
          }}
        >
          <span>{footer}</span>
          <span>tglobal.in/blog</span>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
