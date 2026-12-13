"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/ui/lightbox";

const INITIAL = 12;

/** Masonry wall of photos; any photo opens the full-screen viewer, "Show all" reveals the rest. */
export function PhotoWall({ photos }: { photos: LightboxImage[] }) {
  const [index, setIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const reduce = useReducedMotion();
  const visible = expanded ? photos : photos.slice(0, INITIAL);

  return (
    <>
      <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
        <AnimatePresence initial={false}>
          {visible.map((photo, i) => (
            <motion.li
              key={photo.src}
              className="mb-3 break-inside-avoid sm:mb-4"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: reduce || i < INITIAL ? 0 : (i - INITIAL) * 0.02 }}
            >
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Open photo ${i + 1} of ${photos.length}`}
                className="focus-ring group relative block w-full overflow-hidden rounded-2xl bg-surface"
              >
                <Image
                  src={photo.src}
                  alt=""
                  width={600}
                  height={i % 3 === 0 ? 800 : i % 3 === 1 ? 600 : 700}
                  sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
                  className="h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  style={{ aspectRatio: i % 3 === 0 ? "3 / 4" : i % 3 === 1 ? "1 / 1" : "4 / 5" }}
                  loading="lazy"
                />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {photos.length > INITIAL ? (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setExpanded((v) => !v)} className="pop-btn-secondary" aria-expanded={expanded}>
            {expanded ? "Show Fewer" : `Show All ${photos.length} Photos`}
          </button>
        </div>
      ) : null}

      <Lightbox images={photos} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} label="Photos" />
    </>
  );
}
