import Link from "next/link";
import { ArrowRight } from "lucide-react";

const SERIF = { fontFamily: "var(--font-instrument-serif), serif" } as const;

/* Closing call to action, drawn as an iOS sheet rising from the
   bottom (grabber and all). Copy is the site's existing blog CTA. */
export default function ClosingSheet() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1100px] px-5 pb-10 pt-10 sm:px-8">
      <div className="gm gm-thick rounded-[44px] px-6 pb-12 pt-4 text-center sm:px-12">
        <span aria-hidden className="mx-auto block h-1.5 w-12 rounded-full bg-foreground/20" />
        <h2 className="mt-10 text-[clamp(38px,5.6vw,80px)] font-medium leading-[0.98] tracking-[-0.045em] text-foreground">
          Got a build in mind?
          <br />
          Let&apos;s{" "}
          <span className="italic text-primary" style={SERIF}>
            price
          </span>{" "}
          it.
        </h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-[clamp(16px,1.4vw,19px)] leading-snug text-foreground/70">
          Book a 30-minute call. A one-page sprint plan comes back within 48 hours: fixed cost, fixed
          deadline, fixed scope.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="#book-a-call" className="gl-tint gl-press inline-flex h-14 items-center gap-2 rounded-full px-7 text-[17px] font-medium">
            Book a call with us
            <ArrowRight aria-hidden className="h-5 w-5" />
          </Link>
          <Link href="/work" className="gl gl-press inline-flex h-14 items-center rounded-full px-7 text-[17px] font-medium text-foreground">
            See our work
          </Link>
        </div>
      </div>
    </section>
  );
}
