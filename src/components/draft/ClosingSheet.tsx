import Link from "next/link";

/* Closing call to action: one frosted panel, headline on the left and
   the two actions on the right. Copy is the site's existing blog CTA. */
export default function ClosingSheet() {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-16 pt-10 sm:px-8">
      <div className="gm gm-thick grid gap-10 rounded-[36px] px-7 py-12 sm:px-12 sm:py-14 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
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
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link
            href="#book-a-call"
            className="gl-tint gl-press inline-flex h-14 items-center rounded-full px-7 text-[17px] font-medium"
          >
            Book a call with us
          </Link>
          <Link
            href="/work"
            className="gl-press inline-flex h-14 items-center rounded-full px-5 text-[17px] font-medium text-primary hover:underline"
          >
            See our work
          </Link>
        </div>
      </div>
    </section>
  );
}
