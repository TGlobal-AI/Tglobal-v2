import LogoMark from "@/components/primitives/LogoMark";

/* Sidebar card on a post: who writes this blog, and the one next step.
 * Static server markup; sits above the "On this page" list. */

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

export default function AboutCard() {
  return (
    <aside
      aria-label="About TGlobal"
      className="relative overflow-hidden rounded-[20px] border border-border/70 bg-gradient-to-b from-white to-[#f6f3ff] p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#bd70f6] opacity-20 blur-[60px]"
      />
      <p className="text-[11px] uppercase tracking-[0.2em] text-foreground-mid" style={MONO}>
        About
      </p>
      <div className="mt-4 text-foreground">
        <LogoMark size={30} />
      </div>
      <p className="mt-4 text-[15px] leading-[1.6] text-foreground-mid">
        AI-native engineering that ships 4× faster, with humans still in charge. Fixed scope, fixed cost, fixed
        deadline.
      </p>
      <a
        href="#book-a-call"
        className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-[#6b5ce7] focus-ring"
      >
        Book a call <span aria-hidden>→</span>
      </a>
    </aside>
  );
}
