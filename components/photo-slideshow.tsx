"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Slide = {
  src: string;
  alt: string;
  caption: string;
};

type Props = {
  slides: Slide[];
  /** How often the main image auto-advances while playing. */
  intervalMs?: number;
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const controlClass =
  "focus-ring inline-flex h-9 items-center justify-center rounded-md border border-line bg-surface px-3 text-sm text-ink transition-colors hover:border-ink/40";

export function PhotoSlideshow({ slides, intervalMs = 5000 }: Props) {
  const reduceMotion = useReducedMotion();
  const [ordered, setOrdered] = useState<Slide[]>(slides);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const signature = useMemo(() => slides.map((s) => s.src).join("\0"), [slides]);

  // Shuffle once on the client so every visit starts somewhere different.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setOrdered(shuffle(slides));
      setIndex(0);
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reshuffle only when the set of photos changes
  }, [signature]);

  const count = ordered.length;
  const autoplay = playing && !reduceMotion && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => window.clearInterval(timer);
  }, [autoplay, count, intervalMs]);

  const go = useCallback(
    (next: number) => {
      if (!count) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  // Keep the active thumbnail centred by scrolling only the strip, never the page.
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = thumbRefs.current[index];
    if (!strip || !thumb) return;
    const id = requestAnimationFrame(() => {
      const target = thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2;
      strip.scrollTo({ left: target, behavior: reduceMotion ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(id);
  }, [index, reduceMotion]);

  if (!count) return null;
  const active = ordered[index] ?? ordered[0];

  return (
    <div
      className="min-w-0"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-surface md:aspect-[16/9]">
        <AnimatePresence initial={false}>
          <motion.div
            key={active.src}
            className="absolute inset-0"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <Image src={active.src} alt={active.alt} fill className="object-cover" sizes="(min-width: 1152px) 1104px, 100vw" />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="min-h-[1.25rem] text-sm text-ink-soft" aria-live="polite">
          {active.caption}
        </p>
        <div className="flex items-center gap-2">
          <span className="mr-1 font-mono text-xs tabular-nums text-muted">
            {index + 1} / {count}
          </span>
          <button type="button" onClick={() => go(index - 1)} className={controlClass} aria-label="Previous photo">
            ←
          </button>
          <button type="button" onClick={() => go(index + 1)} className={controlClass} aria-label="Next photo">
            →
          </button>
          {!reduceMotion && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={controlClass}
              aria-pressed={!playing}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            >
              {playing ? "Pause" : "Play"}
            </button>
          )}
        </div>
      </div>

      <div
        ref={stripRef}
        className="mt-4 flex min-w-0 gap-2 overflow-x-auto pb-2 [overflow-anchor:none] [scrollbar-width:thin]"
      >
        {ordered.map((slide, i) => (
          <button
            key={slide.src}
            ref={(el) => {
              thumbRefs.current[i] = el;
            }}
            type="button"
            aria-label={`Show photo ${i + 1} of ${count}`}
            aria-current={i === index ? "true" : undefined}
            onClick={() => {
              setIndex(i);
              setPlaying(false);
            }}
            className={`focus-ring relative h-14 w-20 shrink-0 overflow-hidden rounded-md transition-opacity ${
              i === index ? "opacity-100 ring-2 ring-accent" : "opacity-60 hover:opacity-100"
            }`}
          >
            <Image src={slide.src} alt="" fill className="object-cover" sizes="80px" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
