import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/api";
import { fallbackProjectContent, projectContentMap } from "@/lib/project-content";

type Props = { projects: Project[] };

const linkClass =
  "focus-ring relative z-10 rounded-sm text-ink-soft underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink";

export function ProjectGrid({ projects }: Props) {
  if (!projects.length) {
    return (
      <p className="rounded-lg border border-dashed border-line p-8 text-sm text-ink-soft">
        Projects could not load right now. Browse them on{" "}
        <a href="https://github.com/inezaodon" className="pop-link" target="_blank" rel="noreferrer">
          GitHub
        </a>
        .
      </p>
    );
  }

  return (
    <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
      {projects.map((project, idx) => {
        const content = projectContentMap[project.name];
        const title = content?.title ?? project.name;
        const summary = content?.shortSummary ?? project.description ?? fallbackProjectContent.shortSummary;
        const stack = content?.stack?.slice(0, 3) ?? (project.language ? [project.language] : []);
        const liveUrl =
          content?.liveDeployUrl ??
          (project.homepage && /^https?:\/\//.test(project.homepage) ? project.homepage : null);
        const extraLinks = (content?.extraLinks ?? []).filter((link) => link.showOnCard);

        return (
          <li key={project.id} className="group relative flex min-w-0 flex-col">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-surface">
              <Image
                src={content?.coverImage ?? fallbackProjectContent.coverImage}
                alt=""
                fill
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                sizes="(min-width: 768px) 540px, 100vw"
                priority={idx < 2}
              />
            </div>

            <div className="mt-5 flex min-w-0 flex-1 flex-col">
              <h3 className="text-lg font-semibold tracking-tight text-ink">
                <Link
                  href={`/projects/${project.name}`}
                  className="focus-ring rounded-sm after:absolute after:inset-0 after:content-['']"
                >
                  {title}
                </Link>
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{summary}</p>
              {stack.length ? (
                <p className="mt-3 font-mono text-xs text-muted">{stack.join(" · ")}</p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="font-medium text-ink" aria-hidden>
                  Case study →
                </span>
                {liveUrl ? (
                  <a href={liveUrl} target="_blank" rel="noreferrer" className={linkClass}>
                    Live app
                  </a>
                ) : null}
                <a href={project.html_url} target="_blank" rel="noreferrer" className={linkClass}>
                  Code
                </a>
                {extraLinks.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
