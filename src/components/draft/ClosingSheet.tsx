import Link from "next/link";
import { ArrowRight, BriefcaseBusiness } from "lucide-react";

/* Closing call to action: one frosted panel, headline on the left and
   the two actions on the right. Copy is the site's existing blog CTA. */
export default function ClosingSheet() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-16 pt-10 sm:px-8">
      <div className="gm gm-thick relative grid gap-10 overflow-hidden rounded-[36px] px-7 py-12 sm:px-12 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        {/* same dot grid and reeded lines as the hero backdrop */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="gw-hero-dots opacity-70" />
          <div className="gw-hero-reeds" />
        </div>
        <div>
          <h2 className="text-[clamp(36px,4.8vw,68px)] font-medium leading-[1] tracking-[-0.04em] text-foreground">
            Got a build in mind?
            <br />
            Let&apos;s price it.
          </h2>
          <p className="mt-5 max-w-[46ch] text-[clamp(16px,1.4vw,19px)] leading-snug text-foreground/65">
            Book a 30-minute call. A one-page sprint plan comes back within 48 hours: fixed cost, fixed
            deadline, fixed scope.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 lg:justify-end">
          <Link href="#book-a-call" className="btn-3d h-[60px] gap-3 pl-7 pr-2 text-[17px]">
            <span>Book a call with us</span>
            <span className="btn-orb grid h-11 w-11 place-items-center rounded-full bg-white text-primary shadow-[inset_0_-2px_4px_rgba(75,40,255,0.18),0_4px_10px_-4px_rgba(20,6,90,0.6)]">
              <ArrowRight aria-hidden className="h-5 w-5" />
            </span>
          </Link>
          <Link href="/work" className="btn-glass3d h-[60px] gap-3 pl-2 pr-7 text-[17px]">
            <span className="btn-orb grid h-11 w-11 place-items-center rounded-full bg-[linear-gradient(160deg,#a08cff,#4b28ff)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_14px_-6px_rgba(75,40,255,0.9)]">
              <BriefcaseBusiness aria-hidden className="h-4 w-4" />
            </span>
            <span>See our work</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
