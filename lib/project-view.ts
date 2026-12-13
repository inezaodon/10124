import type { Project } from "@/lib/api";
import { fallbackProjectContent, getProjectGallery, projectContentMap } from "@/lib/project-content";

/** Everything the interactive project card and its pop-up need, serializable for client components. */
export type ProjectView = {
  slug: string;
  title: string;
  tagline: string;
  summary: string;
  description: string[];
  highlights: string[];
  stack: string[];
  cover: string;
  gallery: { src: string; alt: string; caption?: string }[];
  liveUrl: string | null;
  codeUrl: string;
  extraLinks: { label: string; href: string }[];
  pushedAt: string;
};

export function toProjectView(project: Project): ProjectView {
  const content = projectContentMap[project.name];
  const title = content?.title ?? project.name;
  const liveUrl =
    content?.liveDeployUrl ?? (project.homepage && /^https?:\/\//.test(project.homepage) ? project.homepage : null);
  const summary = content?.shortSummary ?? project.description ?? fallbackProjectContent.shortSummary;

  return {
    slug: project.name,
    title,
    tagline: content?.tagline ?? summary,
    summary,
    description: content?.fullDescription ?? (project.description ? [project.description] : []),
    highlights: content?.highlights ?? [],
    stack: content?.stack ?? (project.language ? [project.language] : []),
    cover: content?.coverImage ?? fallbackProjectContent.coverImage,
    gallery: getProjectGallery(content),
    liveUrl,
    codeUrl: project.html_url,
    extraLinks: (content?.extraLinks ?? []).map(({ label, href }) => ({ label, href })),
    pushedAt: project.pushed_at
  };
}

/** Local screenshots only (no stock photos), alternating between projects, for the hero marquee. */
export function projectScreenshots(views: ProjectView[]) {
  const seen = new Set<string>();
  const perProject = views.map((view) =>
    [{ src: view.cover, alt: `${view.title} screenshot`, caption: undefined as string | undefined }, ...view.gallery]
      .filter((img) => img.src.startsWith("/") && !seen.has(img.src) && seen.add(img.src))
      .map((img) => ({ src: img.src, alt: img.alt, caption: img.caption ? `${view.title}: ${img.caption}` : view.title }))
  );
  const out: { src: string; alt: string; caption: string }[] = [];
  for (let round = 0; perProject.some((list) => list.length > round); round++) {
    for (const list of perProject) if (list[round]) out.push(list[round]);
  }
  return out;
}
