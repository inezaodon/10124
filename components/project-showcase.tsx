"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbox } from "@/components/ui/lightbox";
import { CloseButton, Modal } from "@/components/ui/modal";
import { useUrlModal } from "@/lib/use-url-modal";
import type { ProjectView } from "@/lib/project-view";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      {dir === "left" ? <path d="M15 6l-6 6 6 6" /> : <path d="M9 6l6 6-6 6" />}
    </svg>
  );
}

function ProjectCard({ project, onOpen }: { project: ProjectView; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="focus-ring group flex h-full w-full flex-col overflow-hidden rounded-3xl bg-surface p-6 text-left transition-colors duration-300 hover:bg-surface-2"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xl font-medium tracking-[-0.02em] text-ink">{project.title}</h3>
        <span
          aria-hidden
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink transition-[background-color,color] duration-300 group-hover:bg-ink group-hover:text-canvas"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
          >
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
      </div>
      <p className="mt-3 line-clamp-3 text-[15px] leading-snug text-muted">{project.summary}</p>
      <div className="relative mt-6 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-surface-2">
        <Image
          src={project.cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, 80vw"
          className="object-cover object-left-top transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </div>
      <p className="mt-5 font-mono text-xs text-muted">{project.stack.slice(0, 3).join(" · ")}</p>
    </button>
  );
}

function ProjectDetail({
  project,
  onClose,
  onPrev,
  onNext,
  position
}: {
  project: ProjectView;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  position: string;
}) {
  const [figure, setFigure] = useState<number | null>(null);
  const figures = [{ src: project.cover, alt: `${project.title} cover`, caption: project.title }, ...project.gallery];
  const reduce = useReducedMotion();
  const topRef = useRef<HTMLDivElement>(null);

  // Switching projects inside the pop-up starts the reader at the top.
  useEffect(() => {
    topRef.current?.closest('[role="dialog"]')?.scrollTo({ top: 0 });
  }, [project.slug]);

  return (
    <>
      <div ref={topRef} className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-surface px-5 py-4 sm:px-8">
        <p className="font-mono text-xs text-muted">{position}</p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onPrev} aria-label="Previous project" className="icon-btn">
            <Arrow dir="left" />
          </button>
          <button type="button" onClick={onNext} aria-label="Next project" className="icon-btn">
            <Arrow dir="right" />
          </button>
          <CloseButton onClick={onClose} label="Close project" />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.article
          key={project.slug}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="px-5 pb-16 sm:px-8"
        >
          <header className="max-w-3xl pt-4">
            <p className="section-label">Case study</p>
            <h2 className="mt-3 text-[clamp(2rem,5vw,3.5rem)] font-medium leading-[1] tracking-[-0.045em]">{project.title}</h2>
            <p className="mt-5 text-lg leading-snug text-ink-soft">{project.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {project.liveUrl ? (
                <a href={project.liveUrl} target="_blank" rel="noreferrer" className="pop-btn-primary">
                  Open Live App ↗
                </a>
              ) : null}
              <a href={project.codeUrl} target="_blank" rel="noreferrer" className="pop-btn-secondary">
                View Code ↗
              </a>
              <Link href={`/projects/${project.slug}`} className="pop-btn-secondary">
                Full Page
              </Link>
            </div>
          </header>

          <button
            type="button"
            onClick={() => setFigure(0)}
            aria-label={`Enlarge ${project.title} cover`}
            className="focus-ring group relative mt-10 block aspect-[16/9] w-full overflow-hidden rounded-2xl bg-surface-2"
          >
            <Image src={project.cover} alt="" fill sizes="(min-width: 1024px) 960px, 100vw" className="object-cover object-top" />
            <span className="absolute bottom-4 right-4 rounded-full bg-canvas px-3 py-1.5 font-mono text-xs text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              Enlarge
            </span>
          </button>

          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="space-y-4 text-[16px] leading-relaxed text-ink-soft lg:col-span-7">
              {project.description.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <aside className="space-y-8 lg:col-span-5">
              {project.highlights.length ? (
                <div>
                  <p className="section-label">Highlights</p>
                  <ul className="mt-4 space-y-3 text-[15px] leading-snug text-ink-soft">
                    {project.highlights.map((h) => (
                      <li key={h} className="border-t border-line pt-3">
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {project.stack.length ? (
                <div>
                  <p className="section-label">Stack</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {project.stack.map((s) => (
                      <li key={s} className="rounded-full bg-surface-2 px-3 py-1.5 font-mono text-xs text-ink-soft">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {project.extraLinks.length ? (
                <div>
                  <p className="section-label">More links</p>
                  <ul className="mt-4 space-y-2">
                    {project.extraLinks.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} target="_blank" rel="noreferrer" className="pop-link text-sm">
                          {l.label} ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <p className="font-mono text-xs text-muted">Last updated {monthYear.format(new Date(project.pushedAt))}</p>
            </aside>
          </div>

          {project.gallery.length ? (
            <section className="mt-16">
              <p className="section-label">Figures</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {project.gallery.map((img, i) => (
                  <li key={img.src}>
                    <button
                      type="button"
                      onClick={() => setFigure(i + 1)}
                      aria-label={`Enlarge figure: ${img.caption ?? img.alt}`}
                      className="focus-ring group block w-full text-left"
                    >
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-2xl bg-surface-2">
                        <Image
                          src={img.src}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 470px, 100vw"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      </span>
                      {img.caption ? <span className="mt-2 block text-sm text-muted">{img.caption}</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </motion.article>
      </AnimatePresence>

      <Lightbox
        images={figures}
        index={figure}
        onClose={() => setFigure(null)}
        onIndexChange={setFigure}
        label={`${project.title} figures`}
      />
    </>
  );
}

/** Horizontal card rail (arrows, dots, swipe) whose cards open a URL-synced case-study pop-up. */
export function ProjectShowcase({ projects }: { projects: ProjectView[] }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const isValid = useCallback((slug: string) => projects.some((p) => p.slug === slug), [projects]);
  const modal = useUrlModal("project", isValid);
  const openIndex = projects.findIndex((p) => p.slug === modal.value);

  const onScroll = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 16 : rail.clientWidth;
    setActive(Math.round(rail.scrollLeft / step));
    setEdges({ start: rail.scrollLeft < 8, end: rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(onScroll);
    return () => cancelAnimationFrame(id);
  }, [onScroll]);

  const scrollToCard = (i: number) => {
    const rail = railRef.current;
    const card = rail?.children[i] as HTMLElement | undefined;
    if (!rail || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft, behavior: reduce ? "auto" : "smooth" });
  };

  const page = (dir: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.firstElementChild as HTMLElement | null;
    const perView = card ? Math.max(1, Math.floor(rail.clientWidth / (card.offsetWidth + 16))) : 1;
    scrollToCard(Math.min(projects.length - 1, Math.max(0, active + dir * perView)));
  };

  if (!projects.length) {
    return (
      <p className="rounded-3xl bg-surface p-8 text-ink-soft">
        Projects could not load right now. Browse them on{" "}
        <a href="https://github.com/inezaodon" className="pop-link" target="_blank" rel="noreferrer">
          GitHub
        </a>
        .
      </p>
    );
  }

  const current = openIndex >= 0 ? projects[openIndex] : null;
  const go = (delta: number) => modal.open(projects[(openIndex + delta + projects.length) % projects.length].slug);

  return (
    <div>
      <ul
        ref={railRef}
        onScroll={onScroll}
        className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Projects"
      >
        {projects.map((project) => (
          <li key={project.slug} className="w-[82vw] shrink-0 snap-start sm:w-[360px] lg:w-[380px]">
            <ProjectCard project={project} onOpen={() => modal.open(project.slug)} />
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-1.5" aria-label="Choose a project">
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              aria-current={i === active ? "true" : undefined}
              aria-label={`Go to ${p.title}`}
              onClick={() => scrollToCard(i)}
              className={`focus-ring h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                i === active ? "w-8 bg-ink" : "w-1.5 bg-line hover:bg-muted"
              }`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Previous projects" className="icon-btn">
            <Arrow dir="left" />
          </button>
          <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="Next projects" className="icon-btn">
            <Arrow dir="right" />
          </button>
        </div>
      </div>

      <Modal open={Boolean(current)} onClose={modal.close} label={current ? `${current.title} case study` : "Project"}>
        {current ? (
          <ProjectDetail
            project={current}
            onClose={modal.close}
            onPrev={() => go(-1)}
            onNext={() => go(1)}
            position={`${String(openIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`}
          />
        ) : null}
      </Modal>
    </div>
  );
}
