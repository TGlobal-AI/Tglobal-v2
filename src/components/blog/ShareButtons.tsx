"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

import { useMounted } from "@/lib/useMounted";

/* Share a post: copy link, LinkedIn, X, and the phone's own share sheet
 * where the browser has one. Plain links work without JS. */

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

const BTN =
  "grid h-10 w-10 place-items-center rounded-full border border-border/70 bg-white text-foreground-mid transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary focus-ring";

export default function ShareButtons({ url, title, label = "Share" }: { url: string; title: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  /* Checked after mount so server and first client render match. */
  const mounted = useMounted();
  const canNativeShare = mounted && typeof navigator.share === "function";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard blocked: the address bar still has the link. */
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="mr-1 text-sm font-medium text-foreground-mid">{label}</span>
      <button type="button" onClick={copy} className={BTN} aria-label={copied ? "Link copied" : "Copy link"}>
        {copied ? <Check aria-hidden className="h-4 w-4 text-primary" /> : <Link2 aria-hidden className="h-4 w-4" />}
      </button>
      <a
        className={BTN}
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
      >
        <LinkedInIcon />
      </a>
      <a
        className={BTN}
        href={`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
      >
        <XIcon />
      </a>
      {canNativeShare ? (
        <button
          type="button"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          className={`${BTN} sm:hidden`}
          aria-label="More ways to share"
        >
          <Share2 aria-hidden className="h-4 w-4" />
        </button>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
    </div>
  );
}
