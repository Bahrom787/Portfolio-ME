import type { GithubRepo, GithubSnapshot } from "@/types/content";

// Pure helpers for the GitHub dashboard. No tokens here: the browser only
// calls public, unauthenticated endpoints. A token, if used at all, lives in
// the build environment (scripts/fetch-github.mjs).

export const CACHE_KEY = "github-dashboard-v1";
/** A visitor's browser asks GitHub at most once per this period. */
export const CACHE_TTL_MS = 30 * 60 * 1000;

type RawRepo = {
  name?: unknown;
  description?: unknown;
  html_url?: unknown;
  homepage?: unknown;
  language?: unknown;
  stargazers_count?: unknown;
  fork?: unknown;
  created_at?: unknown;
  pushed_at?: unknown;
};

const str = (value: unknown): string | null => (typeof value === "string" && value.length ? value : null);

/** Keeps only the fields the site shows and drops anything malformed. */
export function normalizeRepos(raw: unknown): GithubRepo[] {
  if (!Array.isArray(raw)) return [];
  return (raw as RawRepo[])
    .filter((r) => r && typeof r.name === "string" && typeof r.html_url === "string")
    .map((r) => ({
      name: r.name as string,
      description: str(r.description),
      url: r.html_url as string,
      homepage: str(r.homepage),
      language: str(r.language),
      stars: typeof r.stargazers_count === "number" ? r.stargazers_count : 0,
      fork: r.fork === true,
      createdAt: str(r.created_at) ?? "",
      pushedAt: str(r.pushed_at) ?? "",
    }))
    .sort((a, b) => (a.pushedAt < b.pushedAt ? 1 : -1));
}

/** "https://github.com/user/Repo" → "repo", without empty links and repeats. */
export function repoNames(urls: string[]): string[] {
  return [...new Set(urls.map((url) => url.replace(/\/+$/, "").split("/").pop()?.toLowerCase() ?? "").filter(Boolean))];
}

/**
 * Keeps the repositories the site presents. A new, personal or unfinished
 * repository on the account never appears here by itself.
 */
export function onlyShown(repos: GithubRepo[], shown: string[]): GithubRepo[] {
  return repos.filter((repo) => shown.includes(repo.name.toLowerCase()));
}

/** Public events grouped by day: { "2026-12-17": 4 }. */
export function activityFromEvents(raw: unknown): Record<string, number> {
  const days: Record<string, number> = {};
  if (!Array.isArray(raw)) return days;
  for (const event of raw as { created_at?: unknown }[]) {
    const day = typeof event?.created_at === "string" ? event.created_at.slice(0, 10) : "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) days[day] = (days[day] ?? 0) + 1;
  }
  return days;
}

export interface LanguageShare {
  /** null = repositories without a detected language. */
  name: string | null;
  count: number;
  share: number;
}

/** Main language of each own (non-fork) repository, most common first. */
export function languageBreakdown(repos: GithubRepo[]): LanguageShare[] {
  const own = repos.filter((r) => !r.fork);
  const counts = new Map<string | null, number>();
  for (const repo of own) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count, share: own.length ? count / own.length : 0 }))
    .sort((a, b) => (a.name === null ? 1 : b.name === null ? -1 : b.count - a.count || a.name.localeCompare(b.name)));
}

export function totalStars(repos: GithubRepo[]): number {
  return repos.reduce((sum, repo) => sum + repo.stars, 0);
}

/** The last `days` days ending at `end`, oldest first, with zeroes for quiet days. */
export function activitySeries(activity: Record<string, number>, end: Date, days = 30): { day: string; count: number }[] {
  const series: { day: string; count: number }[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - i));
    const day = date.toISOString().slice(0, 10);
    series.push({ day, count: activity[day] ?? 0 });
  }
  return series;
}

export type LiveResult =
  | { status: "live"; data: Pick<GithubSnapshot, "repos" | "publicRepos" | "followers" | "activity" | "fetchedAt"> }
  | { status: "rate-limited"; resetAt: number | null }
  | { status: "offline" };

type FetchLike = (url: string, init?: { headers?: Record<string, string> }) => Promise<{
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
}>;

/** Reads fresh public data. Never throws: every failure becomes a status the UI can explain. */
export async function fetchLive(username: string, shown: string[], fetchImpl: FetchLike, now: () => Date = () => new Date()): Promise<LiveResult> {
  const headers = { Accept: "application/vnd.github+json" };
  const base = "https://api.github.com";
  try {
    const [userRes, reposRes] = await Promise.all([
      fetchImpl(`${base}/users/${username}`, { headers }),
      fetchImpl(`${base}/users/${username}/repos?per_page=100&sort=pushed`, { headers }),
    ]);
    for (const res of [userRes, reposRes]) {
      if (res.status === 403 || res.status === 429) {
        const reset = Number(res.headers.get("x-ratelimit-reset"));
        return { status: "rate-limited", resetAt: Number.isFinite(reset) && reset > 0 ? reset * 1000 : null };
      }
      if (!res.ok) return { status: "offline" };
    }
    const user = (await userRes.json()) as { public_repos?: unknown; followers?: unknown };
    const repos = onlyShown(normalizeRepos(await reposRes.json()), shown);
    if (!repos.length || typeof user.public_repos !== "number") return { status: "offline" };

    // Activity is optional: if this call fails the rest is still shown.
    let activity: Record<string, number> = {};
    try {
      const eventsRes = await fetchImpl(`${base}/users/${username}/events/public?per_page=100`, { headers });
      if (eventsRes.ok) activity = activityFromEvents(await eventsRes.json());
    } catch {
      activity = {};
    }

    return {
      status: "live",
      data: {
        repos,
        publicRepos: user.public_repos,
        followers: typeof user.followers === "number" ? user.followers : null,
        activity,
        fetchedAt: now().toISOString(),
      },
    };
  } catch {
    return { status: "offline" };
  }
}

interface CacheEntry {
  savedAt: number;
  data: Extract<LiveResult, { status: "live" }>["data"];
}

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function readCache(storage: StorageLike, now: number): CacheEntry["data"] | null {
  try {
    const raw = storage.getItem(CACHE_KEY);
    if (!raw) return null;
    const entry = JSON.parse(raw) as CacheEntry;
    if (!entry || typeof entry.savedAt !== "number" || !Array.isArray(entry.data?.repos)) return null;
    if (now - entry.savedAt > CACHE_TTL_MS) return null;
    return entry.data;
  } catch {
    return null;
  }
}

export function writeCache(storage: StorageLike, data: CacheEntry["data"], now: number): void {
  try {
    storage.setItem(CACHE_KEY, JSON.stringify({ savedAt: now, data } satisfies CacheEntry));
  } catch {
    // storage full or blocked: the dashboard simply asks again next time
  }
}
