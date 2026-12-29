"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GitCommitHorizontal, RefreshCw, Star } from "lucide-react";
import { NumberTicker } from "@/components/ui/number-ticker";
import { buttonClass } from "@/components/ui/button";
import { activitySeries, fetchLive, languageBreakdown, readCache, totalStars, writeCache } from "@/lib/github";
import { formatDate, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { GithubSnapshot } from "@/types/content";

// GitHub's own language colours for the languages in use; others get a neutral tone.
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#663399",
  MDX: "#fcb32c",
  Vue: "#41b883",
  Go: "#00add8",
  Rust: "#dea584",
  "C#": "#178600",
  Java: "#b07219",
  Dart: "#00b4ab",
  Shell: "#89e051",
};

type Status = "saved" | "loading" | "live" | "rate-limited" | "offline";

interface DashboardProps {
  snapshot: GithubSnapshot;
  /** Lower-case names of the repositories that may be listed. */
  shown: string[];
  locale: Locale;
  labels: Dictionary["github"];
  profileUrl: string;
}

export function GithubDashboard({ snapshot, shown, locale, labels, profileUrl }: DashboardProps) {
  const [data, setData] = useState<GithubSnapshot>(snapshot);
  const [status, setStatus] = useState<Status>("saved");
  const rootRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const refresh = useCallback(
    async (force: boolean) => {
      if (busy.current) return;
      busy.current = true;
      try {
        if (!force) {
          const cached = readCache(window.localStorage, Date.now());
          if (cached) {
            setData((current) => ({ ...current, ...cached }));
            setStatus("live");
            return;
          }
        }
        setStatus("loading");
        const result = await fetchLive(snapshot.username, shown, (url, init) => fetch(url, init));
        if (result.status === "live") {
          writeCache(window.localStorage, result.data, Date.now());
          // Commits come from the build-time snapshot; everything else is replaced by live data.
          setData((current) => ({ ...current, ...result.data, activity: Object.keys(result.data.activity).length ? result.data.activity : current.activity }));
          setStatus("live");
        } else {
          setStatus(result.status);
        }
      } finally {
        busy.current = false;
      }
    },
    [snapshot.username, shown],
  );

  // Ask GitHub only when the dashboard is about to be seen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void refresh(false);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [refresh]);

  const languages = languageBreakdown(data.repos);
  const recent = data.repos.filter((r) => !r.fork).slice(0, 5);
  const series = activitySeries(data.activity, new Date(data.fetchedAt));
  const hasActivity = series.some((d) => d.count > 0);
  const peak = Math.max(1, ...series.map((d) => d.count));
  const date = (iso: string) => formatDate(iso, locale);

  // Only real, non-empty numbers become tiles: a zero is a fact, but not a headline.
  const stars = totalStars(data.repos);
  const tiles = [
    { label: labels.repos, value: data.publicRepos },
    { label: labels.languages, value: languages.filter((l) => l.name !== null).length },
    ...(stars > 0 ? [{ label: labels.stars, value: stars }] : []),
    ...(data.followers ? [{ label: labels.followers, value: data.followers }] : []),
  ];
  const lastPush = data.repos[0]?.pushedAt;

  const notice = status === "rate-limited" ? labels.rateLimited : status === "offline" ? labels.offline : status === "loading" ? labels.loading : null;

  return (
    <div ref={rootRef}>
      <div className="grid gap-4 lg:grid-cols-6">
        <dl className="card flex flex-wrap divide-x divide-line lg:col-span-3">
          {tiles.map((tile) => (
            <div key={tile.label} className="flex min-w-[7.5rem] flex-1 flex-col-reverse justify-end gap-2 p-6">
              <dt className="text-sm text-muted">{tile.label}</dt>
              <dd className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
                <NumberTicker value={tile.value} />
              </dd>
            </div>
          ))}
          {lastPush ? (
            <div className="flex min-w-[9rem] flex-1 flex-col-reverse justify-end gap-2 p-6">
              <dt className="text-sm text-muted">{labels.pushed}</dt>
              <dd className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
                <time dateTime={lastPush} suppressHydrationWarning>
                  {formatDate(lastPush, locale, { day: "numeric", month: "short", timeZone: "UTC" })}
                </time>
              </dd>
            </div>
          ) : null}
        </dl>

        <section aria-labelledby="gh-languages" className="card p-6 lg:col-span-3">
          <h3 id="gh-languages" className="text-lg font-semibold">
            {labels.languages}
          </h3>
          <p className="mb-4 text-sm text-muted">{labels.languagesNote}</p>
          <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
            {languages.map((language) => (
              <span
                key={language.name ?? "other"}
                style={{ width: `${language.share * 100}%`, background: language.name ? (LANGUAGE_COLORS[language.name] ?? "var(--accent)") : "var(--line-strong)" }}
              />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {languages.map((language) => (
              <li key={language.name ?? "other"} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 rounded-full"
                  style={{ background: language.name ? (LANGUAGE_COLORS[language.name] ?? "var(--accent)") : "var(--line-strong)" }}
                />
                <span>{language.name ?? labels.noLanguage}</span>
                <span className="font-mono text-xs text-muted">{language.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="gh-recent" className="card p-6 lg:col-span-3">
          <h3 id="gh-recent" className="mb-3 text-lg font-semibold">
            {labels.recentRepos}
          </h3>
          <ul className="divide-y divide-line">
            {recent.map((repo) => (
              <li key={repo.name} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <a href={repo.url} target="_blank" rel="noopener noreferrer" className="link-underline block truncate font-medium">
                    {repo.name}
                  </a>
                  <p className="flex items-center gap-3 text-xs text-muted">
                    {repo.language ? <span>{repo.language}</span> : null}
                    {repo.stars > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Star aria-hidden className="size-3" />
                        {repo.stars}
                      </span>
                    ) : null}
                  </p>
                </div>
                <time dateTime={repo.pushedAt} suppressHydrationWarning className="shrink-0 font-mono text-xs text-muted">
                  {date(repo.pushedAt)}
                </time>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="gh-commits" className="card p-6 lg:col-span-3">
          <h3 id="gh-commits" className="mb-3 text-lg font-semibold">
            {labels.recentCommits}
          </h3>
          <ul className="divide-y divide-line">
            {data.commits.slice(0, 5).map((commit) => (
              <li key={commit.sha} className="flex gap-3 py-3">
                <GitCommitHorizontal aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
                <div className="min-w-0 flex-1">
                  <a href={commit.url} target="_blank" rel="noopener noreferrer" className="link-underline line-clamp-2 text-[0.9375rem]">
                    {commit.message}
                  </a>
                  <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
                    <span className="font-mono">{commit.repo}</span>
                    <time dateTime={commit.date} suppressHydrationWarning>
                      {date(commit.date)}
                    </time>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {hasActivity ? (
          <section aria-labelledby="gh-activity" className="card p-6 lg:col-span-6">
            <h3 id="gh-activity" className="text-lg font-semibold">
              {labels.activity}
            </h3>
            <p className="mb-5 text-sm text-muted">{labels.activityNote}</p>
            <ol className="flex h-28 items-end gap-[3px]">
              {series.map((d) => (
                <li
                  key={d.day}
                  title={`${date(d.day)}: ${d.count}`}
                  className={cn("flex-1 rounded-sm", d.count ? "bg-accent" : "bg-surface-2")}
                  style={{ height: d.count ? `${Math.max(8, (d.count / peak) * 100)}%` : "4%" }}
                >
                  <span className="sr-only">{`${date(d.day)}: ${d.count}`}</span>
                </li>
              ))}
            </ol>
            <div className="mt-2 flex justify-between font-mono text-xs text-muted">
              <span>{date(series[0].day)}</span>
              <span>{date(series[series.length - 1].day)}</span>
            </div>
          </section>
        ) : null}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted">
        <p className="flex items-center gap-2" aria-live="polite">
          <span aria-hidden className={cn("size-2 rounded-full", status === "live" ? "bg-emerald-500" : status === "loading" ? "animate-pulse bg-accent" : "bg-amber-500")} />
          <span className="text-text">{status === "live" ? labels.live : labels.saved}</span>
          <span>
            {labels.updated}:{" "}
            <time dateTime={data.fetchedAt} suppressHydrationWarning>
              {formatDate(data.fetchedAt, locale, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })} UTC
            </time>
          </span>
        </p>
        {notice ? <p role="status">{notice}</p> : null}
        <div className="flex gap-2 sm:ml-auto">
          <button type="button" onClick={() => void refresh(true)} disabled={status === "loading"} className={buttonClass({ variant: "outline", size: "sm" })}>
            <RefreshCw aria-hidden className={cn(status === "loading" && "animate-spin")} />
            {labels.refresh}
          </button>
          <a href={profileUrl} target="_blank" rel="noopener noreferrer me" className={buttonClass({ variant: "ghost", size: "sm" })}>
            {labels.viewProfile}
          </a>
        </div>
      </div>
    </div>
  );
}
