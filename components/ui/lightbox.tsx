"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { CloseButton, Modal } from "@/components/ui/modal";

export type LightboxImage = { src: string; alt: string; caption?: string };

type Props = {
  images: LightboxImage[];
  /** Index to show, or null when closed. */
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  label?: string;
};

/** Full-screen image viewer: arrows, keyboard, swipe, counter, caption below the image. */
export function Lightbox({ images, index, onClose, onIndexChange, label = "Image viewer" }: Props) {
  const reduce = useReducedMotion();
  const [direction, setDirection] = useState(0);
  const count = images.length;
  const open = index !== null && count > 0;
  const current = open ? images[index] : null;

  const step = useCallback(
    (delta: number) => {
      if (index === null || !count) return;
      setDirection(delta);
      onIndexChange((index + delta + count) % count);
    },
    [count, index, onIndexChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) step(1);
    else if (info.offset.x > 60) step(-1);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      label={label}
      variant="center"
      className="flex !h-[100dvh] !max-h-none flex-col !rounded-none !bg-canvas sm:!max-w-none"
    >
      {current && index !== null ? (
        <>
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <p className="font-mono text-xs tabular-nums text-muted" aria-live="polite">
              {index + 1} / {count}
            </p>
            <CloseButton onClick={onClose} />
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={current.src}
                custom={direction}
                className="relative h-full w-full touch-pan-y"
                initial={reduce ? false : { opacity: 0, x: direction * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -60 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                drag={count > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={onDragEnd}
              >
                <Image src={current.src} alt={current.alt} fill className="object-contain" sizes="100vw" priority />
              </motion.div>
            </AnimatePresence>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous image"
                  className="icon-btn absolute left-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next image"
                  className="icon-btn absolute right-4 top-1/2 hidden -translate-y-1/2 sm:inline-flex"
                >
                  →
                </button>
              </>
            )}
          </div>

          <div className="flex min-h-[4.5rem] items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <p className="max-w-2xl text-sm text-ink-soft">{current.caption}</p>
            {count > 1 && (
              <div className="flex gap-2 sm:hidden">
                <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="icon-btn">
                  ←
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next image" className="icon-btn">
                  →
                </button>
              </div>
            )}
          </div>
        </>
      ) : null}
    </Modal>
  );
}
