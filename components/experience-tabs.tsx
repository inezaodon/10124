"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useId, useState } from "react";

type Experience = { role: string; org: string; period: string; bullets: string[] };

/** Role list on the left, animated detail panel on the right; arrow keys move between roles. */
export function ExperienceTabs({ items }: { items: Experience[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const baseId = useId();
  const current = items[active];

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    setActive(next);
    document.getElementById(`${baseId}-tab-${next}`)?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label="Roles"
        onKeyDown={onKeyDown}
        className="-mx-6 flex snap-x gap-3 overflow-x-auto px-6 pb-1 [scrollbar-width:none] lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-0"
      >
        {items.map((item, i) => {
          const selected = i === active;
          return (
            <button
              key={`${item.role}-${item.org}`}
              id={`${baseId}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`focus-ring relative w-[78vw] shrink-0 snap-start rounded-2xl p-5 text-left transition-colors duration-300 sm:w-[340px] lg:w-full ${
                selected ? "bg-surface-2" : "bg-surface hover:bg-surface-2/60"
              }`}
            >
              {selected ? (
                <motion.span
                  layoutId={`${baseId}-marker`}
                  className="absolute inset-y-4 left-0 w-[3px] rounded-full bg-accent"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 34 }}
                />
              ) : null}
              <span className="block font-mono text-xs text-muted">{item.period}</span>
              <span className={`mt-2 block text-[17px] font-medium leading-snug ${selected ? "text-ink" : "text-ink-soft"}`}>
                {item.role}
              </span>
              <span className="mt-1 block text-sm text-muted">{item.org}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        className="min-h-[18rem] rounded-3xl bg-surface p-7 sm:p-10 lg:col-span-7"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-mono text-xs text-muted">{current.period}</p>
            <h3 className="mt-3 text-2xl font-medium leading-tight tracking-[-0.03em] sm:text-3xl">{current.role}</h3>
            <p className="mt-1 text-ink-soft">{current.org}</p>
            <ul className="mt-8 space-y-4">
              {current.bullets.map((b, i) => (
                <motion.li
                  key={b}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.06, duration: 0.3 }}
                  className="flex gap-4 text-[15px] leading-relaxed text-ink-soft"
                >
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  <span>{b}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
