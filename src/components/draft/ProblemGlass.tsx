import { AngularLogo, AwsLogo, BlankLogo, ChatGptLogo, GoogleLogo, NodeJsLogo } from "@/components/problem/brand-logos";

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

/* Problem section: frosted content cards, with the answer card
   ("Enters TGlobal") in brand-tinted glass so it reads as the way out. */
export default function ProblemGlass() {
  return (
    <section id="problem" className="relative z-10 mx-auto w-full max-w-[1320px] scroll-mt-28 px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
        <div>
          <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-foreground/55" style={MONO}>
            Problem with Development Currently
          </p>
          <h2 className="mt-3 text-[clamp(38px,5.4vw,76px)] font-medium leading-[0.98] tracking-[-0.04em] text-foreground">
            Building Software Is Still Too Slow
          </h2>
        </div>
        <p className="max-w-[40ch] text-[clamp(17px,1.4vw,20px)] leading-snug text-foreground/70 lg:justify-self-end">
          Despite better tools, teams still struggle to ship fast and scale efficiently.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
        <article className="gm gm-lift flex flex-col justify-between gap-8 rounded-[32px] p-6 sm:p-7 lg:row-span-2">
          <div>
            <h3 className="text-[clamp(22px,2.2vw,30px)] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Too many tools, not enough clarity
            </h3>
            <p className="mt-2 max-w-[38ch] text-[15.5px] leading-snug text-foreground/65">
              Building software today means stitching together dozens of tools: design, development,
              testing, deployment.
            </p>
          </div>
          {/* tool badges scattered like app icons someone forgot to sort */}
          <div className="grid grid-cols-3 place-items-center gap-4 rounded-[24px] bg-white/40 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
            {[ChatGptLogo, AngularLogo, NodeJsLogo, AwsLogo, GoogleLogo, BlankLogo].map((Logo, i) => (
              <span key={i} className="scale-90" style={{ transform: `rotate(${[-8, 5, -3, 7, -6, 4][i]}deg)` }}>
                <Logo />
              </span>
            ))}
          </div>
        </article>

        <article className="gm gm-lift flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7">
          <div>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Development cycles take months
            </h3>
            <p className="mt-2 text-[15px] leading-snug text-foreground/65">
              From writing code to testing and deployment, most of the process is still manual.
            </p>
          </div>
          <div>
            <div className="flex items-baseline justify-between text-[13px] text-foreground/60">
              <span>Completion</span>
              <span className="font-medium text-foreground">60%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-foreground/10">
              <div className="h-full w-[60%] rounded-full bg-[linear-gradient(90deg,#bd70f6,#4b28ff)]" />
            </div>
          </div>
        </article>

        <article className="gm gm-lift flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7">
          <div>
            <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground">
              Scaling introduces complexity
            </h3>
            <p className="mt-2 text-[15px] leading-snug text-foreground/65">
              As systems evolve, they become harder to maintain.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/problem/scaling.svg" alt="" className="mx-auto h-24 w-auto opacity-90" />
        </article>

        <article className="gl-tint flex flex-col justify-between gap-6 rounded-[32px] p-6 sm:p-7 md:col-span-2">
          <h3 className="text-[22px] font-medium tracking-[-0.02em]">Enters TGlobal</h3>
          <p className="text-[clamp(56px,7vw,104px)] font-medium leading-none tracking-[-0.05em]">
            4X <span aria-hidden className="text-white/60">&gt;&gt;&gt;&gt;&gt;</span>
          </p>
        </article>
      </div>
    </section>
  );
}
