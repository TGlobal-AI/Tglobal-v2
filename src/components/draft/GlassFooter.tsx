import Link from "next/link";

import LogoMark from "@/components/primitives/LogoMark";

/* Draft footer: quiet and tidy, like the foot of apple.com. Same links
   and tagline as the live footer, but pointing at this page's sections. */
const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "#top" },
      { label: "Problem", href: "#problem" },
      { label: "How it works", href: "#how" },
      { label: "Capabilities", href: "#capabilities" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Work", href: "/work" },
      { label: "Process", href: "/process" },
      { label: "About us", href: "/about" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", href: "#faq" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Contact us", href: "#book-a-call" },
    ],
  },
  {
    title: "Follow",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/tglobal_ai" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/tglobal-digital/" },
    ],
  },
] as const;

export default function GlassFooter() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-[1320px] px-5 pb-10 sm:px-8">
      <div className="gm rounded-[32px] px-7 pb-8 pt-10 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <Link href="#top" aria-label="TGlobal home" className="inline-block">
              <LogoMark size={30} />
            </Link>
            <p className="mt-4 max-w-[30ch] text-[15px] leading-snug text-foreground/60">
              AI-native engineering. Outcomes per sprint, not hours per week.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <p className="text-[13px] font-semibold text-foreground">{col.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map((l) => {
                    const external = l.href.startsWith("http");
                    return (
                      <li key={l.label}>
                        {external ? (
                          <a
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[14px] text-foreground/60 transition-colors hover:text-foreground"
                          >
                            {l.label}
                          </a>
                        ) : (
                          <Link href={l.href} className="text-[14px] text-foreground/60 transition-colors hover:text-foreground">
                            {l.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="mt-10 border-t border-foreground/[0.08] pt-6 text-[13px] text-foreground/50">
          Copyright © {new Date().getFullYear()} TGlobal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
