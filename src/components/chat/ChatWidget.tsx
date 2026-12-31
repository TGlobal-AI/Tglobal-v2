"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, RotateCcw, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/cn";

type Turn = { role: "user" | "assistant"; content: string };

const STORE_KEY = "tg-chat-v1";
const MAX_CHARS = 2000;
const EMAIL = "growth@tglobal.in";

const STARTERS = [
  "How does a two-week sprint work?",
  "What does a project cost?",
  "Show me work like a retail back office",
  "Can you work with our in-house team?",
] as const;

const MONO = { fontFamily: "var(--font-mono), 'JetBrains Mono', monospace" } as const;

/* Turn "/process" style paths and the email address into links; keep
   everything else as plain text (the route asks Claude for no markdown). */
function linkify(text: string): ReactNode[] {
  const parts = text.split(/(\b[\w.+-]+@[\w-]+\.[\w.]+\b|(?<![\w/])\/(?:work|process|about|blog|contact-us|privacy)(?:\/[\w-]+)?\b)/g);
  return parts.map((part, i) => {
    if (!part) return null;
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(part)) {
      return (
        <a key={i} href={`mailto:${part}`} className="font-medium text-primary underline underline-offset-2">
          {part}
        </a>
      );
    }
    if (part.startsWith("/")) {
      return (
        <Link key={i} href={part} className="font-medium text-primary underline underline-offset-2">
          {part}
        </Link>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const reduce = useReducedMotion();

  /* This tab's conversation is restored the first time the panel opens,
     and saved after every finished reply. */
  const restoredRef = useRef(false);
  const restore = () => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) setTurns(JSON.parse(saved) as Turn[]);
    } catch {
      /* storage blocked: start fresh */
    }
  };

  useEffect(() => {
    if (busy || !restoredRef.current) return;
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(turns.slice(-20)));
    } catch {
      /* ignore */
    }
  }, [turns, busy]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim().slice(0, MAX_CHARS);
      if (!content || busy) return;
      /* The API needs user/assistant alternation; keep the last 18 turns. */
      const history: Turn[] = [...turns, { role: "user" as const, content }].slice(-19);
      while (history.length && history[0]!.role !== "user") history.shift();
      setTurns([...turns, { role: "user", content }, { role: "assistant", content: "" }]);
      setDraft("");
      setBusy(true);

      const write = (reply: string) =>
        setTurns((prev) => {
          const next = prev.slice();
          next[next.length - 1] = { role: "assistant", content: reply };
          return next;
        });

      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          write(
            err.error === "rate_limited"
              ? `That's a lot of questions in a short time. Give it a few minutes, or email ${EMAIL}.`
              : err.error === "not_configured"
                ? `The assistant is offline right now. Email ${EMAIL} or book a call at /contact-us and the team will reply within 48 hours.`
                : `I couldn't answer that. Try again, or email ${EMAIL}.`,
          );
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let reply = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          write(reply);
        }
        if (!reply.trim()) write(`I couldn't answer that. Try again, or email ${EMAIL}.`);
      } catch (e) {
        if ((e as Error).name !== "AbortError") {
          write(`The connection dropped. Try again, or email ${EMAIL}.`);
        }
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [busy, turns],
  );

  const reset = () => {
    abortRef.current?.abort();
    setTurns([]);
    setBusy(false);
    inputRef.current?.focus();
  };

  const panelMotion = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 24, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 16, scale: 0.97 },
      };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            key="panel"
            role="dialog"
            aria-modal="false"
            aria-label="Ask TGlobal"
            {...panelMotion}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            style={{
              transformOrigin: "bottom right",
              /* Brand gradient border: the white fill paints the padding box,
                 the gradient shows only through the transparent border. */
              background:
                "linear-gradient(rgba(255,255,255,0.95), rgba(255,255,255,0.95)) padding-box, linear-gradient(135deg, #bd70f6 0%, #4b28ff 50%, #fc5038 100%) border-box",
            }}
            className="fixed inset-x-2 bottom-2 top-16 z-[60] flex flex-col overflow-hidden rounded-[28px] border-2 border-transparent shadow-[0_32px_80px_-24px_rgba(14,10,30,0.45),0_0_0_1px_rgba(255,255,255,0.7)_inset] backdrop-blur-2xl backdrop-saturate-150 sm:inset-x-auto sm:bottom-24 sm:right-6 sm:top-auto sm:h-[min(620px,calc(100dvh-8rem))] sm:w-[400px]"
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-[#bd70f6]/30 bg-white px-4 py-3.5">
              <span
                aria-hidden
                className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-8px_rgba(75,40,255,0.7)]"
                style={{ background: "linear-gradient(140deg, #bd70f6, #4b28ff)" }}
              >
                <Sparkles className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-medium leading-tight text-foreground">Ask TGlobal</p>
                <p className="flex items-center gap-1.5 text-[12px] text-muted">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
                  AI assistant · answers from our site
                </p>
              </div>
              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={reset}
                  className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-[#f1edff] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label="Start a new conversation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  launcherRef.current?.focus();
                }}
                className="grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-[#f1edff] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Messages */}
            <div
              ref={listRef}
              data-lenis-prevent
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f7f5ff] px-4 py-4"
              aria-live="polite"
              aria-busy={busy}
            >
              {turns.length === 0 ? (
                <div className="flex h-full flex-col justify-end gap-4">
                  <div>
                    <p className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-foreground">
                      Hi. What are you building?
                    </p>
                    <p className="mt-1.5 text-[15px] leading-snug text-muted">
                      Ask about our process, terms or past work. A person reads every project brief.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {STARTERS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="lg-press rounded-full border border-[#bd70f6]/45 bg-white px-3.5 py-2 text-left text-[14px] text-foreground/85 shadow-[0_4px_12px_-8px_rgba(75,40,255,0.5)] transition-colors hover:border-[#4b28ff]/40 hover:bg-[#f1edff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                turns.map((t, i) => (
                  <div key={i} className={cn("flex", t.role === "user" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed",
                        t.role === "user"
                          ? "rounded-br-md text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_-14px_rgba(75,40,255,0.9)]"
                          : "rounded-bl-md border border-[#bd70f6]/35 bg-white text-foreground shadow-[0_6px_18px_-12px_rgba(75,40,255,0.45)]",
                      )}
                      style={t.role === "user" ? { background: "linear-gradient(140deg, #6a45ff, #4b28ff)" } : undefined}
                    >
                      {t.content ? (
                        t.role === "assistant" ? linkify(t.content) : t.content
                      ) : (
                        <span className="inline-flex gap-1 py-1" aria-label="Thinking">
                          {[0, 1, 2].map((d) => (
                            <motion.span
                              key={d}
                              className="h-1.5 w-1.5 rounded-full bg-foreground/40"
                              animate={reduce ? undefined : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                              transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }}
                            />
                          ))}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Composer */}
            <form
              className="border-t border-[#bd70f6]/30 bg-white px-3 pb-3 pt-2.5"
              onSubmit={(e) => {
                e.preventDefault();
                send(draft);
              }}
            >
              <div className="flex items-end gap-2 rounded-[22px] border-[1.5px] border-[#bd70f6]/50 bg-[#f7f5ff] p-1.5 pl-4 transition-colors focus-within:border-[#4b28ff] focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/25">
                <label htmlFor="tg-chat-input" className="sr-only">
                  Your message
                </label>
                <textarea
                  id="tg-chat-input"
                  ref={inputRef}
                  rows={1}
                  value={draft}
                  maxLength={MAX_CHARS}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      send(draft);
                    }
                  }}
                  placeholder="Ask anything about working with us"
                  className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] text-foreground placeholder:text-muted focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !draft.trim()}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-opacity disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  style={{ background: "linear-gradient(140deg, #6a45ff, #4b28ff)" }}
                  aria-label="Send"
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 px-2 text-[11px] leading-snug text-muted" style={MONO}>
                Answers by Claude (Anthropic) and can be wrong. Don&apos;t share personal or confidential details.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          restore();
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Ask TGlobal, AI assistant"}
        className={cn(
          "lg lg-press fixed bottom-4 right-4 z-[60] flex h-14 items-center gap-2.5 rounded-full p-2 text-[16px] sm:pr-5 font-medium text-foreground sm:bottom-6 sm:right-6",
          open && "max-sm:hidden",
        )}
      >
        <span
          aria-hidden
          className="grid h-10 w-10 place-items-center rounded-full text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          style={{ background: "linear-gradient(140deg, #bd70f6, #4b28ff)" }}
        >
          {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        </span>
        <span className="hidden sm:inline">{open ? "Close" : "Ask TGlobal"}</span>
      </button>
    </>
  );
}
