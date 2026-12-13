import { useQuery } from "@tanstack/react-query";
import { ExternalLink, GitFork, Github, Star } from "lucide-react";

import { socials } from "@/data/portfolioData";

type ContributionDay = { date: string; count: number; level: number };

export type GitHubStatsData = {
  username: string;
  publicRepos: number;
  followers?: number;
  totalStars: number;
  topRepos: Array<{
    name: string;
    stars: number;
    description: string | null;
    language: string | null;
    url: string;
  }>;
  languages?: Array<{ name: string; count: number }>;
  contributions?: { total: number; weeks: ContributionDay[][] } | null;
  lastUpdated: string;
};

const relativeTime = (iso: string) => {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
};

const fetchStats = async (): Promise<GitHubStatsData> => {
  const res = await fetch("/api/github-stats");
  if (!res.ok) throw new Error(`Failed to load GitHub stats (${res.status})`);
  return res.json();
};

const LEVEL_CLASSES = [
  "bg-foreground/[0.06]",
  "bg-primary/30",
  "bg-primary/55",
  "bg-primary/80",
  "bg-primary",
];

const ContributionHeatmap = ({ weeks, total }: { weeks: ContributionDay[][]; total: number }) => (
  <div className="glass-card p-6 hover:translate-y-0">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Contributions</p>
      <p className="text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{total.toLocaleString()}</span> in the last year
      </p>
    </div>
    <div className="mt-5 overflow-x-auto no-scrollbar">
      <div className="flex w-max gap-[3px]" role="img" aria-label={`${total} GitHub contributions in the last year`}>
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {week.map((day) => (
              <div
                key={day.date}
                title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                className={`h-[10px] w-[10px] rounded-[2px] ${LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0]}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
    <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
      Less
      {LEVEL_CLASSES.map((cls) => (
        <span key={cls} className={`h-[10px] w-[10px] rounded-[2px] ${cls}`} />
      ))}
      More
    </div>
  </div>
);

const GitHubStats = () => {
  const { data, isError, isLoading } = useQuery({
    queryKey: ["github-stats"],
    queryFn: fetchStats,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });

  // Stay out of the way if the stats store isn't available (e.g. local dev without Redis).
  if (isError) return null;

  const statTiles = data
    ? [
        { label: "Public repos", value: data.publicRepos },
        { label: "Total stars", value: data.totalStars },
        ...(data.contributions ? [{ label: "Contributions (1y)", value: data.contributions.total }] : []),
        ...(typeof data.followers === "number" ? [{ label: "Followers", value: data.followers }] : []),
      ]
    : [];

  return (
    <section className="section-shell pt-0">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="section-kicker">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Live from GitHub
            </span>
            <h2 className="mt-6 text-3xl font-bold sm:text-4xl">What I'm shipping in the open.</h2>
          </div>
          <a
            href={socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
          >
            <Github className="h-4 w-4" />@{socials.github.split("/").pop()}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {isLoading || !data ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-[0.25rem] border border-border bg-card" />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statTiles.map(({ label, value }) => (
                <div key={label} className="glass-card p-5 hover:translate-y-0">
                  <p className="font-mono text-3xl font-medium tabular-nums">{value.toLocaleString()}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>

            {data.contributions?.weeks?.length ? (
              <div className="mt-4">
                <ContributionHeatmap weeks={data.contributions.weeks} total={data.contributions.total} />
              </div>
            ) : null}

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="glass-card p-6 hover:translate-y-0">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Top repositories</p>
                <ul className="mt-4 divide-y divide-border">
                  {data.topRepos.map((repo) => (
                    <li key={repo.name}>
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 font-medium transition group-hover:text-primary">
                            <GitFork className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate">{repo.name}</span>
                          </p>
                          {repo.description ? (
                            <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{repo.description}</p>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-sm text-muted-foreground">
                          {repo.language ? <span>{repo.language}</span> : null}
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Star className="h-3.5 w-3.5" />
                            {repo.stars}
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {data.languages?.length ? (
                <div className="glass-card p-6 hover:translate-y-0">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Languages</p>
                  <ul className="mt-4 space-y-3">
                    {(() => {
                      const max = Math.max(...data.languages.map((l) => l.count));
                      return data.languages.map((lang) => (
                        <li key={lang.name}>
                          <div className="flex justify-between text-sm">
                            <span>{lang.name}</span>
                            <span className="tabular-nums text-muted-foreground">
                              {lang.count} repo{lang.count === 1 ? "" : "s"}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 rounded-full bg-foreground/[0.06]">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${(lang.count / max) * 100}%` }}
                            />
                          </div>
                        </li>
                      ));
                    })()}
                  </ul>
                </div>
              ) : null}
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Synced {relativeTime(data.lastUpdated)}
            </p>
          </>
        )}
      </div>
    </section>
  );
};

export default GitHubStats;
