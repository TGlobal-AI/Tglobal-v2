import { Star } from "lucide-react";

/* Stats as an iOS home-screen widget stack: small, medium and wide
   widgets on one grid, same words as the live Stats section. */

const FLAGS = [
  { src: "/flags/1.svg", alt: "United States" },
  { src: "/flags/2.svg", alt: "England" },
  { src: "/flags/3.svg", alt: "United Kingdom" },
  { src: "/flags/4.svg", alt: "Canada" },
  { src: "/flags/5.svg", alt: "South Africa" },
  { src: "/flags/6.svg", alt: "Brazil" },
  { src: "/flags/7.svg", alt: "Germany" },
  { src: "/flags/8.svg", alt: "Bangladesh" },
] as const;

/* The tools we build with, drawn like app icons on a home screen.
   Logos are self-hosted (CSP); the two /integrations files carry their
   own round plate, so they are scaled up to clip it. */
const TOOLS = [
  { src: "/tools/claude.svg", name: "Claude" },
  { src: "/tools/cursor.svg", name: "Cursor" },
  { src: "/tools/githubcopilot.svg", name: "Copilot" },
  { src: "/tools/googlegemini.svg", name: "Gemini" },
  { src: "/tools/n8n.svg", name: "n8n" },
  { src: "/integrations/2.svg", name: "Figma", plate: true },
  { src: "/tools/linear.svg", name: "Linear" },
  { src: "/tools/supabase.svg", name: "Supabase" },
  { src: "/tools/vercel.svg", name: "Vercel" },
  { src: "/integrations/3.svg", name: "AWS", plate: true },
] as const;

function Big({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <p
      className="text-[40px] font-medium leading-none tracking-[-0.05em] sm:text-[clamp(52px,6vw,84px)]"
      style={{ color: tone }}
    >
      {children}
    </p>
  );
}

export default function WidgetsGlass() {
  return (
    <section aria-labelledby="results" className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
      <h2 id="results" className="mb-6 text-[15px] font-semibold text-primary">
        Results that speak
      </h2>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {/* small */}
        <article className="gm gm-lift flex aspect-square flex-col justify-between rounded-[32px] p-5 sm:p-6">
          <Big tone="#4b28ff">+270%</Big>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Increase in efficiency</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With our AI driven software development process, the efficiency of work increases
            </p>
          </div>
        </article>

        {/* small */}
        <article className="gm gm-lift flex aspect-square flex-col justify-between rounded-[32px] p-5 sm:p-6">
          <Big tone="#fc5038">4X</Big>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Faster Development Time</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With us you can start your business on time.
            </p>
          </div>
        </article>

        {/* medium */}
        <article className="gm gm-lift col-span-2 flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7">
          <ul className="grid grid-cols-5 gap-x-2 gap-y-4">
            {TOOLS.map((t) => (
              <li key={t.name} className="flex flex-col items-center gap-1.5">
                <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-[14px] bg-white shadow-[inset_0_0_0_1px_rgba(14,10,30,0.06),0_8px_18px_-12px_rgba(14,10,30,0.45)] sm:h-14 sm:w-14 sm:rounded-[16px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.src}
                    alt=""
                    width={28}
                    height={28}
                    className={"plate" in t ? "h-full w-full scale-[1.35]" : "h-6 w-6 sm:h-7 sm:w-7"}
                  />
                </span>
                <span className="text-[11px] font-medium text-foreground/70 sm:text-[12px]">{t.name}</span>
              </li>
            ))}
          </ul>
          <div>
            <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Seamless Workflow Integration
            </h3>
            <p className="mt-1.5 max-w-[40ch] text-[15px] leading-snug text-foreground/65">
              From Design to Delivery. We keep things clean, fast, and collaborative.
            </p>
          </div>
        </article>

        {/* small */}
        <article className="gm gm-lift flex aspect-square flex-col justify-between rounded-[32px] p-5 sm:p-6">
          <div>
            <Big tone="#00a656">98%</Big>
            <span className="mt-3 flex gap-0.5 text-[#f5b400]" aria-label="Five stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} aria-hidden className="h-4 w-4 fill-current" />
              ))}
            </span>
          </div>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Client Satisfaction</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              Rated 5-stars across all platforms. We deliver exactly what your business needs.
            </p>
          </div>
        </article>

        {/* wide */}
        <article className="gm gm-lift col-span-2 flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7 lg:col-span-3">
          <div className="flex flex-wrap items-center">
            {FLAGS.map((f, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={f.alt}
                src={f.src}
                alt={f.alt}
                width={52}
                height={52}
                className="-ml-2 h-[52px] w-[52px] rounded-full ring-[3px] ring-white/90 first:ml-0"
                style={{ zIndex: FLAGS.length - i }}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
                Worldwide development
              </h3>
              <p className="mt-1.5 max-w-[46ch] text-[15px] leading-snug text-foreground/65">
                We collaborate with startups and businesses across the US, Europe, and Asia.
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
