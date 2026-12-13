const GITHUB_USER = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "inezaodon";

export function GitHubContributions() {
  const src = `https://ghchart.xqsit94.in/dark:default/${encodeURIComponent(GITHUB_USER)}`;
  return (
    <div className="overflow-hidden rounded-3xl bg-surface p-5 sm:p-7">
      {/* eslint-disable-next-line @next/next/no-img-element -- external SVG chart */}
      <img
        src={src}
        alt="GitHub contributions in the last year"
        width={828}
        height={128}
        className="h-auto w-full max-w-full"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
