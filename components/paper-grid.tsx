"use client";

import { useCallback } from "react";
import { CloseButton, Modal } from "@/components/ui/modal";
import { useUrlModal } from "@/lib/use-url-modal";

type Paper = { title: string; category: string; file: string; summary: string };

const slugOf = (file: string) => file.replace(/^.*\//, "").replace(/\.pdf$/i, "");

/** Paper cards; each opens a pop-up with the summary and an inline PDF preview (deep-linked as ?paper=slug). */
export function PaperGrid({ papers }: { papers: Paper[] }) {
  const isValid = useCallback((slug: string) => papers.some((p) => slugOf(p.file) === slug), [papers]);
  const modal = useUrlModal("paper", isValid);
  const current = papers.find((p) => slugOf(p.file) === modal.value) ?? null;
  const [lead, ...rest] = papers;

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[lead, ...rest].map((paper, i) => (
          <li key={paper.file} className={i === 0 ? "md:col-span-2 lg:col-span-2 lg:row-span-2" : ""}>
            <button
              type="button"
              onClick={() => modal.open(slugOf(paper.file))}
              aria-haspopup="dialog"
              className="focus-ring group flex h-full w-full flex-col justify-between rounded-3xl bg-surface p-6 text-left transition-colors duration-300 hover:bg-surface-2 sm:p-7"
            >
              <div>
                <p className="font-mono text-xs text-muted">{paper.category}</p>
                <h3
                  className={`mt-3 font-medium leading-tight tracking-[-0.025em] text-ink ${
                    i === 0 ? "text-[clamp(1.6rem,3vw,2.5rem)]" : "text-lg"
                  }`}
                >
                  {paper.title}
                </h3>
                <p className={`mt-3 text-[15px] leading-snug text-muted ${i === 0 ? "line-clamp-5 max-w-xl" : "line-clamp-3"}`}>
                  {paper.summary}
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-ink">
                Read
                <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
                  →
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Modal open={Boolean(current)} onClose={modal.close} label={current ? current.title : "Paper"}>
        {current ? (
          <div className="flex min-h-full flex-col">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-surface px-5 py-4 sm:px-8">
              <p className="font-mono text-xs text-muted">{current.category}</p>
              <div className="flex items-center gap-2">
                <a href={current.file} target="_blank" rel="noreferrer" className="pop-btn-secondary px-4 py-2.5">
                  Open PDF ↗
                </a>
                <CloseButton onClick={modal.close} label="Close paper" />
              </div>
            </div>
            <div className="grid flex-1 gap-8 px-5 pb-8 sm:px-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.04em]">
                  {current.title}
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-ink-soft">{current.summary}</p>
              </div>
              <div className="min-h-[60vh] overflow-hidden rounded-2xl bg-surface-2 lg:col-span-8">
                <iframe
                  src={`${current.file}#view=FitH&toolbar=0`}
                  title={`${current.title} (PDF preview)`}
                  className="h-full min-h-[60vh] w-full"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
