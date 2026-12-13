"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { originStory } from "@/lib/content";

export function OriginStoryLauncher() {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reduceMotion = useReducedMotion();

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setScrollProgress(max > 0 ? el.scrollTop / max : 1);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Schedule initial progress update to avoid setState-in-effect lint.
    requestAnimationFrame(() => onScroll());
  }, [open, onScroll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="focus-ring group inline-flex items-baseline gap-2 rounded-sm text-left text-[15px] text-ink-soft transition-colors hover:text-ink"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? titleId : undefined}
      >
        <span className="underline decoration-line underline-offset-4 group-hover:decoration-ink">
          {originStory.launchHint}
        </span>
        <span aria-hidden className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
          →
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <motion.div
              className="flex h-full min-h-0 w-full flex-col bg-canvas"
              initial={reduceMotion ? false : { opacity: 0.92 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0.92 }}
              transition={{ duration: 0.2 }}
            >
              <header className="relative z-10 flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-canvas px-4 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="pop-btn-secondary shrink-0 px-3 py-2"
                >
                  <span aria-hidden className="text-lg leading-none">
                    ←
                  </span>
                  Back to main page
                </button>
                <div className="min-w-0 flex-1">
                  <p id={titleId} className="section-label">
                    My path into CS
                  </p>
                </div>
              </header>

              <div className="relative z-10 h-0.5 w-full shrink-0 bg-line">
                <div
                  className="h-full bg-accent transition-[width] duration-150 ease-out"
                  style={{ width: `${Math.min(100, scrollProgress * 100)}%` }}
                />
              </div>

              <div
                ref={scrollRef}
                onScroll={onScroll}
                className="relative z-10 min-h-0 flex-1 touch-pan-y overscroll-contain overflow-y-auto overflow-x-hidden px-4 py-6 pb-[max(3rem,env(safe-area-inset-bottom,0px))] sm:px-8 sm:py-8 sm:pb-[max(4rem,env(safe-area-inset-bottom,0px))]"
              >
                <motion.article
                  className="mx-auto max-w-[38rem] py-4 sm:py-10"
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >
                  <h2 className="mb-8 text-3xl font-semibold tracking-tight text-ink">How memes got me into computer science</h2>
                  <div className="space-y-5 text-[17px] leading-[1.75] text-ink-soft">
                    {originStory.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </motion.article>

                <div className="mx-auto mt-6 max-w-[38rem] border-t border-line pt-8">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="pop-btn-primary"
                  >
                    <span aria-hidden>←</span> Back to main page
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
