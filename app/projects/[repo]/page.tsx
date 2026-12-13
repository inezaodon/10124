import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { notFound, redirect } from "next/navigation";
import { isRepoApprovedForPortfolio } from "@/lib/portfolio-allowlist";
import { getPortfolioAllowlist } from "@/lib/portfolio-github";
import { INTERNSHIP_UMBRELLA_SLUG, isCollapsedInternshipRepo, isExcludedPortfolioRepo } from "@/lib/portfolio-config";
import {
  projectContentMap,
  resolveGitHubRepoName,
  type ProjectGalleryImage
} from "@/lib/project-content";

type Props = { params: Promise<{ repo: string }> };

async function getRepo(repo: string) {
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "inezaodon";
  const githubRepo = resolveGitHubRepoName(repo);
  const response = await fetch(`https://api.github.com/repos/${username}/${githubRepo}`, {
    next: { revalidate: 300 },
    headers: { Accept: "application/vnd.github+json" }
  });

  if (!response.ok) return null;
  return response.json() as Promise<{
    name: string;
    description: string | null;
    html_url: string;
    stargazers_count: number;
    forks_count: number;
    updated_at: string;
    pushed_at: string;
    language: string | null;
    homepage: string | null;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { repo } = await params;
  if (isExcludedPortfolioRepo(repo)) {
    return { title: "Project Not Found" };
  }
  if (isCollapsedInternshipRepo(repo)) {
    return { title: "CI/CD Self-Updating Internship Page" };
  }
  const allowlist = await getPortfolioAllowlist();
  if (!isRepoApprovedForPortfolio(repo, allowlist)) {
    return { title: "Project Not Found" };
  }
  const project = await getRepo(repo);
  const content = projectContentMap[repo];

  return {
    title: content?.title ?? (project ? `${project.name} | Project Details` : "Project Not Found"),
    description: content?.shortSummary ?? project?.description ?? "Project details and metrics"
  };
}

function Shot({ image, className }: { image: ProjectGalleryImage; className?: string }) {
  return (
    <figure className={className}>
      <div className="relative h-64 overflow-hidden rounded-lg border border-line bg-surface md:h-80">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          className="object-cover object-top"
          sizes="(min-width: 1024px) 720px, 100vw"
        />
      </div>
      {image.caption ? (
        <figcaption className="mt-2 px-1 text-sm text-muted">{image.caption}</figcaption>
      ) : null}
    </figure>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { repo } = await params;
  if (isExcludedPortfolioRepo(repo)) {
    notFound();
  }
  if (isCollapsedInternshipRepo(repo)) {
    redirect(`/projects/${INTERNSHIP_UMBRELLA_SLUG}`);
  }
  const allowlist = await getPortfolioAllowlist();
  if (!isRepoApprovedForPortfolio(repo, allowlist)) {
    notFound();
  }
  const project = await getRepo(repo);
  const content = projectContentMap[repo];

  if (!project) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="mx-auto max-w-6xl px-6 py-20">
          <p className="section-label">Case study</p>
          <h1 className="section-title">This project could not load right now</h1>
          <p className="mt-3 text-[15px] text-ink-soft">
            GitHub may be rate-limiting requests. Try again in a minute, or{" "}
            <Link href="/#projects" className="pop-link">
              go back to all projects
            </Link>
            .
          </p>
        </main>
      </>
    );
  }

  const liveUrl =
    content?.liveDeployUrl ??
    (project.homepage && /^https?:\/\//.test(project.homepage) ? project.homepage : null);
  const displayName = content?.title ?? project.name;
  const extras = content?.galleryImages ?? [];
  const inlineImage = extras[0];
  const midImages = extras.slice(1, 3);
  const restImages = extras.slice(3);
  const extraLinks = content?.extraLinks ?? [];
  const paragraphs = content?.fullDescription ?? [project.description ?? "Description coming soon."];

  return (
    <>
    <SiteHeader />
    <main id="main" className="relative mx-auto max-w-6xl space-y-12 px-6 py-12">
      <Link
        href="/"
        className="focus-ring inline-block rounded-sm text-sm text-ink-soft transition-colors hover:text-ink"
      >
        ← Back to portfolio
      </Link>

      <section className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <p className="pop-kicker">Case study</p>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-ink md:text-5xl">{displayName}</h1>
          <p className="text-lg text-ink-soft">
            {content?.tagline ?? project.description ?? "A practical software project with strong engineering focus."}
          </p>
          <p className="font-mono text-xs text-muted">
            Last updated{" "}
            {new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(
              new Date(project.pushed_at)
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={project.html_url} className="pop-btn-primary" target="_blank" rel="noreferrer">
              View Code
            </a>
            {liveUrl ? (
              <a href={liveUrl} className="pop-btn-secondary" target="_blank" rel="noreferrer">
                Open Live App
              </a>
            ) : null}
          </div>
          {extraLinks.length ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {extraLinks.map((link) => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring rounded-md border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div className="relative h-72 overflow-hidden rounded-lg border border-line bg-surface md:h-96">
          <Image
            src={content?.coverImage ?? "/project-covers/default.svg"}
            alt={`${displayName} hero visual`}
            fill
            className="object-cover object-top"
            sizes="(min-width: 1024px) 560px, 100vw"
            priority
          />
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-3">
        <article className="pop-glass-soft space-y-6 p-6 lg:col-span-2">
          <h2 className="text-2xl font-semibold text-ink">Full Project Description</h2>
          <div className="space-y-4 text-ink-soft">
            {paragraphs.map((paragraph, index) => (
              <div key={paragraph} className="space-y-5">
                <p>{paragraph}</p>
                {index === 0 && inlineImage ? <Shot image={inlineImage} /> : null}
              </div>
            ))}
          </div>
        </article>

        <aside className="pop-glass-soft space-y-4 p-6">
          <h3 className="text-xl font-semibold text-ink">Highlights</h3>
          <ul className="list-disc space-y-2 pl-5 text-sm text-ink-soft">
            {(content?.highlights ?? ["Implemented project features with clear engineering goals."]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3 className="pt-2 text-xl font-bold">Tech Used</h3>
          <ul className="flex flex-wrap gap-2">
            {(content?.stack ?? [project.language ?? "Software Engineering"]).map((tool) => (
              <li
                key={tool}
                className="rounded-md border border-line px-2.5 py-1 font-mono text-xs text-ink-soft"
              >
                {tool}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      {midImages.length ? (
        <section className="space-y-3">
          <h2 className="text-2xl font-semibold text-ink">Inside the live site</h2>
          <div className={`grid gap-5 ${midImages.length > 1 ? "md:grid-cols-2" : ""}`}>
            {midImages.map((image) => (
              <Shot key={image.src} image={image} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="grid gap-5 md:grid-cols-2">
        <div className="relative h-64 overflow-hidden rounded-lg border border-line md:h-80">
          <Image
            src={content?.galleryImage ?? content?.coverImage ?? "/project-covers/default.svg"}
            alt={`${displayName} supporting visual`}
            fill
            className="object-cover object-top"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
        <div className="rounded-lg border border-line bg-surface p-6">
          <h3 className="text-xl font-semibold text-ink">Why this project matters</h3>
          <p className="mt-3 text-ink-soft">
            {content?.shortSummary ??
              "This project demonstrates practical thinking, implementation depth, and the ability to ship meaningful software."}
          </p>
          {extraLinks.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {extraLinks.map((link) => (
                <a
                  key={`matter-${link.label}-${link.href}`}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="pop-link text-sm"
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {restImages.length ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-ink">Gallery</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {restImages.map((image) => (
              <Shot key={image.src} image={image} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
    </>
  );
}
