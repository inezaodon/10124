import { ContactForm } from "@/components/contact-form";
import { ExperienceTabs } from "@/components/experience-tabs";
import { GitHubContributions } from "@/components/github-contributions";
import { HeroMarquee } from "@/components/hero-marquee";
import { OriginStoryLauncher } from "@/components/origin-story-overlay";
import { PaperGrid } from "@/components/paper-grid";
import { PhotoWall } from "@/components/photo-wall";
import { ProjectShowcase } from "@/components/project-showcase";
import { SiteHeader } from "@/components/site-header";
import { CONTACT_EMAIL } from "@/components/social-links";
import { CountUp } from "@/components/ui/count-up";
import { Reveal } from "@/components/ui/reveal";
import { papers, resumeHighlights } from "@/lib/content";
import { getDevtoPosts, getGitHubProjects } from "@/lib/api";
import { projectScreenshots, toProjectView } from "@/lib/project-view";
import { getSlideshowSlides } from "@/lib/slideshow";

export const revalidate = 60;

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Figures taken straight from the resume bullets in lib/content.ts. */
const stats = [
  { value: 100000, label: "Impostor iris pairs sampled per audit run, without N² model calls", decimals: 0 },
  { value: 70000, label: "FFHQ face images used to train the 0.33M-parameter quality CNN", decimals: 0 },
  { value: 0.866, label: "Pearson r between predicted and OFIQ face-image quality", decimals: 3 }
];

function SectionIntro({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <Reveal className="mb-12 max-w-3xl">
      <p className="section-label">{label}</p>
      <h2 className="section-title">{title}</h2>
      {children ? <p className="mt-5 max-w-2xl text-lg leading-snug text-muted">{children}</p> : null}
    </Reveal>
  );
}

export default async function HomePage() {
  const [projectsResult, postsResult, slidesResult] = await Promise.allSettled([
    getGitHubProjects(),
    getDevtoPosts(),
    getSlideshowSlides()
  ]);
  const projects = projectsResult.status === "fulfilled" ? projectsResult.value.map(toProjectView) : [];
  const posts = postsResult.status === "fulfilled" ? postsResult.value : [];
  const photos = slidesResult.status === "fulfilled" ? slidesResult.value : [];
  const screenshots = projectScreenshots(projects);
  const marqueePhotos = photos.slice(0, 14);
  const education = resumeHighlights.education[0];

  return (
    <>
      <SiteHeader />

      <main id="main">
        {/* Hero: centered statement, then two opposing rows of real work and photos */}
        <section className="overflow-hidden pb-24 pt-12 sm:pt-16">
          <div className="mx-auto max-w-5xl px-6 text-center">
            <Reveal>
              <p className="section-label">{resumeHighlights.title}</p>
              <h1 className="display-xl mx-auto mt-5 max-w-4xl">Odon Ineza builds ML systems and the software around them.</h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-snug text-muted">{resumeHighlights.pitch}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href="#projects" className="pop-btn-primary">
                  See My Work →
                </a>
                <a href={resumeHighlights.resumeShortPath} target="_blank" rel="noreferrer" className="pop-btn-secondary">
                  Resume (PDF)
                </a>
              </div>
              <div className="mt-5 flex justify-center">
                <OriginStoryLauncher />
              </div>
            </Reveal>
          </div>

          {screenshots.length || marqueePhotos.length ? (
            <div className="mt-12">
              <HeroMarquee top={screenshots.length ? screenshots : marqueePhotos} bottom={marqueePhotos} />
              <p className="mt-5 text-center font-mono text-xs text-muted">Click any tile to open it</p>
            </div>
          ) : null}
        </section>

        {/* Numbers */}
        <section aria-labelledby="impact-label" className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="text-center">
            <p className="section-label" id="impact-label">
              Research, in numbers
            </p>
          </Reveal>
          <ul className="mt-12 grid gap-10 sm:grid-cols-3">
            {stats.map((stat, i) => (
              <li key={stat.label} className="text-center">
                <Reveal delay={i * 0.08}>
                  <p className="text-[clamp(3rem,7vw,5.5rem)] font-medium leading-none tracking-[-0.05em]">
                    <CountUp value={stat.value} decimals={stat.decimals} />
                  </p>
                  <p className="mx-auto mt-4 max-w-[16rem] text-sm leading-snug text-muted">{stat.label}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        {/* Projects */}
        <section id="projects" className="mx-auto max-w-6xl px-6 py-24">
          <SectionIntro label="Selected work" title="Projects">
            Open any card for the case study: figures you can enlarge, highlights, the stack, and links to the code and live
            app.
          </SectionIntro>
          <Reveal>
            <ProjectShowcase projects={projects} />
          </Reveal>
          <Reveal className="mt-16">
            <p className="section-label mb-4">GitHub activity, last 12 months</p>
            <GitHubContributions />
          </Reveal>
        </section>

        {/* Experience */}
        <section id="experience" className="mx-auto max-w-6xl px-6 py-24">
          <SectionIntro label="Experience" title="Research and engineering" />
          <Reveal>
            <ExperienceTabs items={resumeHighlights.experience} />
          </Reveal>
          <Reveal className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl bg-surface p-7">
              <p className="section-label">Skills</p>
              <ul className="mt-5 space-y-3 text-[15px] leading-snug text-ink-soft">
                {resumeHighlights.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col justify-between rounded-3xl bg-surface p-7">
              <div>
                <p className="section-label">Education</p>
                <p className="mt-5 text-xl font-medium tracking-[-0.02em]">{education.school}</p>
                <p className="mt-1 text-ink-soft">{education.degree}</p>
                <p className="mt-2 font-mono text-xs text-muted">{education.detail}</p>
              </div>
              <a href={resumeHighlights.resumeShortPath} target="_blank" rel="noreferrer" className="pop-btn-primary mt-8 self-start">
                Download Resume
              </a>
            </div>
          </Reveal>
        </section>

        {/* Writing */}
        <section id="writing" className="mx-auto max-w-6xl px-6 py-24">
          <SectionIntro label="Research & writing" title="Papers and essays">
            Open one to read the summary and preview the PDF without leaving the page.
          </SectionIntro>
          <Reveal>
            <PaperGrid papers={papers} />
          </Reveal>
          {posts.length ? (
            <Reveal className="mt-14">
              <p className="section-label mb-4">On Dev.to</p>
              <ul className="divide-y divide-line rounded-3xl bg-surface px-7">
                {posts.map((post) => (
                  <li key={post.id} className="flex flex-wrap items-baseline justify-between gap-2 py-5">
                    <a href={post.url} target="_blank" rel="noreferrer" className="pop-link">
                      {post.title}
                    </a>
                    <span className="font-mono text-xs tabular-nums text-muted">
                      {dateFormat.format(new Date(post.published_at))}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : null}
        </section>

        {/* Photos */}
        {photos.length ? (
          <section id="photos" className="mx-auto max-w-6xl px-6 py-24">
            <SectionIntro label="Outside the editor" title="Photos" />
            <Reveal>
              <PhotoWall photos={photos} />
            </Reveal>
          </section>
        ) : null}

        {/* Contact */}
        <section id="contact" className="mx-auto max-w-6xl px-6 py-24">
          <Reveal className="grid gap-12 rounded-[2rem] bg-surface p-7 sm:p-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="section-label">Contact</p>
              <h2 className="section-title">Ask me a specific question.</h2>
              <p className="mt-5 text-[15px] leading-relaxed text-muted">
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
          </Reveal>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-6 pb-10 pt-16">
        <p className="text-[clamp(3rem,12vw,9rem)] font-medium leading-[0.9] tracking-[-0.06em] text-surface-2" aria-hidden>
          Odon Ineza
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted">
          <p>{resumeHighlights.title}</p>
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
