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

const TOOLS = [
  { src: "/integrations/1.svg", alt: "Google" },
  { src: "/integrations/2.svg", alt: "Figma" },
  { src: "/integrations/3.svg", alt: "AWS" },
] as const;

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

function Big({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <p
      className="bg-clip-text text-[40px] font-medium sm:text-[clamp(52px,6vw,84px)] leading-none tracking-[-0.05em] text-transparent"
      style={{ backgroundImage: tone }}
    >
      {children}
    </p>
  );
}

export default function WidgetsGlass() {
  return (
    <section aria-labelledby="results" className="relative z-10 mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
      <h2 id="results" className="mb-6 text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
        Results that speak
      </h2>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {/* small */}
        <article className="gm gm-lift flex aspect-square flex-col justify-between rounded-[32px] p-5 sm:p-6">
          <Big tone="linear-gradient(135deg,#4b28ff,#bd70f6)">+270%</Big>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Increase in efficiency</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With our AI driven software development process, the efficiency of work increases
            </p>
          </div>
        </article>

        {/* small */}
        <article className="gm gm-lift flex aspect-square flex-col justify-between rounded-[32px] p-5 sm:p-6">
          <Big tone="linear-gradient(135deg,#fc5038,#ff9a7a)">4X</Big>
          <div>
            <h3 className="text-[17px] font-semibold text-foreground">Faster Development Time</h3>
            <p className="mt-1 hidden text-[14px] leading-snug text-foreground/65 sm:block">
              With us you can start your business on time.
            </p>
          </div>
        </article>

        {/* medium */}
        <article className="gm gm-lift col-span-2 flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7">
          <div className="flex items-center gap-2">
            {TOOLS.map((t, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={t.alt}
                src={t.src}
                alt={t.alt}
                width={56}
                height={56}
                className="h-14 w-14 rounded-[18px] shadow-[0_10px_24px_-14px_rgba(14,10,30,0.5)]"
                style={{ transform: `rotate(${(i - 1) * 6}deg)` }}
              />
            ))}
          </div>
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
            <Big tone="linear-gradient(135deg,#00a656,#5fd39a)">98%</Big>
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
