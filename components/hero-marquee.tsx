"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxImage } from "@/components/ui/lightbox";

type Props = {
  top: LightboxImage[];
  bottom: LightboxImage[];
};

function Row({
  items,
  offset,
  direction,
  duration,
  tileClass,
  onOpen
}: {
  items: LightboxImage[];
  offset: number;
  direction: "left" | "right";
  duration: number;
  tileClass: string;
  onOpen: (index: number) => void;
}) {
  // Rendered twice so the -50% translate loops seamlessly; the copy is hidden from assistive tech.
  return (
    <div className="marquee relative overflow-hidden" role="list" aria-label="Gallery strip">
      <div
        className="marquee-track flex w-max gap-4 pr-4"
        data-direction={direction}
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        {[0, 1].map((copy) =>
          items.map((item, i) => (
            <button
              key={`${copy}-${item.src}`}
              type="button"
              role={copy === 0 ? "listitem" : undefined}
              aria-hidden={copy === 1 ? true : undefined}
              tabIndex={copy === 1 ? -1 : 0}
              aria-label={copy === 0 ? `Open ${item.caption ?? item.alt}` : undefined}
              onClick={() => onOpen(offset + i)}
              className={`focus-ring group relative shrink-0 overflow-hidden rounded-2xl bg-surface ${tileClass}`}
            >
              <Image
                src={item.src}
                alt=""
                fill
                sizes="420px"
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
            </button>
          ))
        )}
      </div>
    </div>
  );
}

/** Two opposing rows of real screenshots and photos; any tile opens the full-screen viewer. */
export function HeroMarquee({ top, bottom }: Props) {
  const all = [...top, ...bottom];
  const [index, setIndex] = useState<number | null>(null);

  return (
    <div className="space-y-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <Row items={top} offset={0} direction="left" duration={70} tileClass="h-48 w-72 sm:h-60 sm:w-96" onOpen={setIndex} />
      <Row
        items={bottom}
        offset={top.length}
        direction="right"
        duration={90}
        tileClass="h-48 w-40 sm:h-60 sm:w-48"
        onOpen={setIndex}
      />
      <Lightbox images={all} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} label="Gallery" />
    </div>
  );
}
