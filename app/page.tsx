import { ContactForm } from "@/components/contact-form";
import { GitHubContributions } from "@/components/github-contributions";
import { OriginStoryLauncher } from "@/components/origin-story-overlay";
import { PhotoSlideshow } from "@/components/photo-slideshow";
import { ProjectGrid } from "@/components/project-grid";
import { SiteHeader } from "@/components/site-header";
import { CONTACT_EMAIL } from "@/components/social-links";
import { papers, resumeHighlights } from "@/lib/content";
import { getSlideshowSlides } from "@/lib/slideshow";
import { getDevtoPosts, getGitHubProjects } from "@/lib/api";

export const revalidate = 60;

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function SectionHeading({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="section-label">{label}</p>
      <h2 className="section-title">{title}</h2>
      {children ? <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{children}</p> : null}
    </div>
  );
}

export default async function HomePage() {
  const [projectsResult, postsResult, slidesResult] = await Promise.allSettled([
    getGitHubProjects(),
    getDevtoPosts(),
    getSlideshowSlides()
  ]);
  const projects = projectsResult.status === "fulfilled" ? projectsResult.value : [];
  const posts = postsResult.status === "fulfilled" ? postsResult.value : [];
  const slides = slidesResult.status === "fulfilled" ? slidesResult.value : [];
  const [current, ...previous] = resumeHighlights.experience;
  const education = resumeHighlights.education[0];

  return (
    <>
      <SiteHeader />

      <main id="main" className="mx-auto max-w-6xl px-6">
        {/* Hero */}
        <section className="grid gap-12 border-b border-line pb-16 pt-16 md:grid-cols-12 md:pb-24 md:pt-24">
          <div className="md:col-span-7">
            <p className="section-label">{resumeHighlights.title}</p>
            <h1 className="mt-5 text-5xl font-semibold tracking-[-0.035em] text-ink md:text-6xl">
              {resumeHighlights.name}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{resumeHighlights.pitch}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={resumeHighlights.resumeShortPath} target="_blank" rel="noreferrer" className="pop-btn-primary">
                View Resume
              </a>
              <a href="#contact" className="pop-btn-secondary">
                Get in Touch
              </a>
            </div>
            <div className="mt-8">
              <OriginStoryLauncher />
            </div>
          </div>

          <aside className="md:col-span-5 md:pl-8">
            <p className="flex items-center gap-2 text-sm text-ink">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              Open to internships and collaborations
            </p>
            <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
              <div className="py-4">
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Now</dt>
                <dd className="mt-1.5 font-medium text-ink">{current.role}</dd>
                <dd className="text-ink-soft">
                  {current.org} · {current.period}
                </dd>
              </div>
              {previous.map((exp) => (
                <div key={`${exp.role}-${exp.org}`} className="py-4">
                  <dt className="sr-only">Previously</dt>
                  <dd className="font-medium text-ink">{exp.role}</dd>
                  <dd className="text-ink-soft">
                    {exp.org} · {exp.period}
                  </dd>
                </div>
              ))}
              <div className="py-4">
                <dt className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Education</dt>
                <dd className="mt-1.5 font-medium text-ink">{education.school}</dd>
                <dd className="text-ink-soft">{education.degree}</dd>
              </div>
            </dl>
          </aside>
        </section>

        {/* Work */}
        <section id="projects" className="border-b border-line py-20 md:py-24">
          <SectionHeading label="Selected work" title="Projects">
            Each one opens a case study with the full write-up, the code, and the live app where there is one.
          </SectionHeading>
          <ProjectGrid projects={projects} />
          <div className="mt-16 max-w-3xl">
            <p className="section-label mb-4">GitHub activity, last 12 months</p>
            <GitHubContributions />
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="border-b border-line py-20 md:py-24">
          <SectionHeading label="Experience" title="Research and engineering" />
          <ol className="divide-y divide-line border-t border-line">
            {resumeHighlights.experience.map((exp) => (
              <li key={`${exp.role}-${exp.org}`} className="grid gap-3 py-8 md:grid-cols-12 md:gap-8">
                <p className="font-mono text-xs tabular-nums text-muted md:col-span-3 md:pt-1">{exp.period}</p>
                <div className="md:col-span-9">
                  <h3 className="text-lg font-semibold tracking-tight text-ink">{exp.role}</h3>
                  <p className="text-[15px] text-ink-soft">{exp.org}</p>
                  <ul className="mt-4 max-w-3xl space-y-2.5 text-[15px] leading-relaxed text-ink-soft">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet} className="relative pl-5 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2.5 before:bg-muted">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            <li className="grid gap-3 py-8 md:grid-cols-12 md:gap-8">
              <p className="font-mono text-xs text-muted md:col-span-3 md:pt-1">Education</p>
              <div className="md:col-span-9">
                <h3 className="text-lg font-semibold tracking-tight text-ink">{education.school}</h3>
                <p className="text-[15px] text-ink-soft">{education.degree}</p>
                <p className="mt-1 font-mono text-xs text-muted">{education.detail}</p>
              </div>
            </li>
            <li className="grid gap-3 py-8 md:grid-cols-12 md:gap-8">
              <p className="font-mono text-xs text-muted md:col-span-3 md:pt-1">Skills</p>
              <ul className="space-y-2 text-[15px] leading-relaxed text-ink-soft md:col-span-9">
                {resumeHighlights.strengths.map((strength) => (
                  <li key={strength}>{strength}</li>
                ))}
              </ul>
            </li>
          </ol>
          <a
            href={resumeHighlights.resumeShortPath}
            target="_blank"
            rel="noreferrer"
            className="pop-btn-secondary mt-10"
          >
            Download Resume (PDF)
          </a>
        </section>

        {/* Writing */}
        <section id="writing" className="border-b border-line py-20 md:py-24">
          <SectionHeading label="Research & writing" title="Papers and essays">
            Technical reports first, then essays and coursework.
          </SectionHeading>
          <ul className="divide-y divide-line border-y border-line">
            {papers.map((paper) => (
              <li key={paper.file} className="group relative grid gap-2 py-6 md:grid-cols-12 md:gap-8">
                <p className="font-mono text-xs text-muted md:col-span-3 md:pt-1">{paper.category}</p>
                <div className="min-w-0 md:col-span-8">
                  <h3 className="text-base font-semibold tracking-tight text-ink">
                    <a
                      href={paper.file}
                      target="_blank"
                      rel="noreferrer"
                      className="focus-ring rounded-sm after:absolute after:inset-0 after:content-['']"
                    >
                      {paper.title}
                    </a>
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-[15px] leading-relaxed text-ink-soft">{paper.summary}</p>
                </div>
                <p
                  className="text-sm text-muted transition-colors group-hover:text-ink md:col-span-1 md:pt-1 md:text-right"
                  aria-hidden
                >
                  PDF ↗
                </p>
              </li>
            ))}
          </ul>

          {posts.length ? (
            <div className="mt-14">
              <p className="section-label mb-4">On Dev.to</p>
              <ul className="divide-y divide-line border-y border-line">
                {posts.map((post) => (
                  <li key={post.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                    <a href={post.url} target="_blank" rel="noreferrer" className="pop-link">
                      {post.title}
                    </a>
                    <span className="font-mono text-xs tabular-nums text-muted">
                      {dateFormat.format(new Date(post.published_at))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        {/* Photos */}
        {slides.length ? (
          <section id="photos" className="border-b border-line py-20 md:py-24">
            <SectionHeading label="Outside the editor" title="Photos" />
            <PhotoSlideshow slides={slides} />
          </section>
        ) : null}

        {/* Contact */}
        <section id="contact" className="grid gap-12 py-20 md:grid-cols-12 md:py-24">
          <div className="md:col-span-5">
            <p className="section-label">Contact</p>
            <h2 className="section-title">Ask me a specific question</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              Pick a topic and I will reply to the email you give. Internship, research, and project questions are all
              welcome.
            </p>
            <p className="mt-6 text-[15px] text-ink-soft">
              Or email{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="pop-link">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
          <div className="md:col-span-7">
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted">
          <p>{resumeHighlights.name}</p>
          <div className="flex gap-6">
            <a href="https://github.com/inezaodon" target="_blank" rel="noreferrer" className="focus-ring rounded-sm hover:text-ink">
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/odon-ineza-7304a8271/"
              target="_blank"
              rel="noreferrer"
              className="focus-ring rounded-sm hover:text-ink"
            >
              LinkedIn
            </a>
            <a href={resumeHighlights.resumeShortPath} target="_blank" rel="noreferrer" className="focus-ring rounded-sm hover:text-ink">
              Resume
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
