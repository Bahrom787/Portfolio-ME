import { describe, expect, it } from "vitest";
import { activityFromEvents, activitySeries, CACHE_KEY, CACHE_TTL_MS, fetchLive, languageBreakdown, normalizeRepos, onlyShown, readCache, repoNames, totalStars, writeCache } from "@/lib/github";

const rawRepo = (name: string, extra: Record<string, unknown> = {}) => ({
  name,
  html_url: `https://github.com/u/${name}`,
  description: null,
  homepage: "",
  language: "TypeScript",
  stargazers_count: 0,
  fork: false,
  created_at: "2026-01-01T00:00:00Z",
  pushed_at: "2026-01-02T00:00:00Z",
  ...extra,
});

const response = (status: number, body: unknown, headers: Record<string, string> = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
  json: async () => body,
});

function memoryStorage() {
  const map = new Map<string, string>();
  return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), map };
}

describe("normalizeRepos", () => {
  it("keeps the shown fields and sorts by last push", () => {
    const repos = normalizeRepos([rawRepo("old", { pushed_at: "2026-01-01T00:00:00Z" }), rawRepo("new", { pushed_at: "2026-02-01T00:00:00Z", stargazers_count: 3 })]);
    expect(repos.map((r) => r.name)).toEqual(["new", "old"]);
    expect(repos[0]).toMatchObject({ stars: 3, homepage: null, language: "TypeScript", fork: false });
  });

  it("drops malformed entries instead of throwing", () => {
    expect(normalizeRepos("nope")).toEqual([]);
    expect(normalizeRepos([null, { name: 1 }, rawRepo("ok")])).toHaveLength(1);
  });
});

describe("repositories on the site", () => {
  it("reads names from links and skips empty ones", () => {
    expect(repoNames(["https://github.com/u/One", "", "https://github.com/u/two/", "https://github.com/u/one"])).toEqual(["one", "two"]);
  });

  it("hides every repository the site does not present", () => {
    const repos = normalizeRepos([rawRepo("One"), rawRepo("personal-page")]);
    expect(onlyShown(repos, ["one"]).map((r) => r.name)).toEqual(["One"]);
  });
});

describe("languageBreakdown", () => {
  it("counts own repositories only and puts 'no language' last", () => {
    const repos = normalizeRepos([rawRepo("a"), rawRepo("b"), rawRepo("c", { language: "Python" }), rawRepo("d", { language: null }), rawRepo("fork", { fork: true, language: "Go" })]);
    const result = languageBreakdown(repos);
    expect(result.map((l) => [l.name, l.count])).toEqual([["TypeScript", 2], ["Python", 1], [null, 1]]);
    expect(result.reduce((sum, l) => sum + l.share, 0)).toBeCloseTo(1);
  });

  it("sums stars", () => {
    expect(totalStars(normalizeRepos([rawRepo("a", { stargazers_count: 2 }), rawRepo("b", { stargazers_count: 5 })]))).toBe(7);
  });
});

describe("activity", () => {
  it("groups public events by day and ignores broken ones", () => {
    expect(activityFromEvents([{ created_at: "2026-12-17T10:00:00Z" }, { created_at: "2026-12-17T12:00:00Z" }, { created_at: "2026-12-16T01:00:00Z" }, {}, { created_at: 5 }])).toEqual({
      "2026-12-17": 2,
      "2026-12-16": 1,
    });
  });

  it("builds a continuous series with zeroes for quiet days", () => {
    const series = activitySeries({ "2026-12-17": 2 }, new Date("2026-12-17T08:00:00Z"), 3);
    expect(series).toEqual([{ day: "2026-12-15", count: 0 }, { day: "2026-12-16", count: 0 }, { day: "2026-12-17", count: 2 }]);
  });
});

describe("fetchLive", () => {
  const now = () => new Date("2026-12-17T00:00:00Z");

  it("returns live data when GitHub answers", async () => {
    const result = await fetchLive(
      "u",
      ["a", "b"],
      async (url) => {
        if (url.endsWith("/users/u")) return response(200, { public_repos: 3, followers: 1 });
        if (url.includes("/repos")) return response(200, [rawRepo("a"), rawRepo("B"), rawRepo("personal-page")]);
        return response(200, [{ created_at: "2026-12-16T00:00:00Z" }]);
      },
      now,
    );
    expect(result.status).toBe("live");
    if (result.status !== "live") return;
    expect(result.data.publicRepos).toBe(3);
    expect(result.data.repos.map((r) => r.name).sort()).toEqual(["B", "a"]);
    expect(result.data.activity).toEqual({ "2026-12-16": 1 });
    expect(result.data.fetchedAt).toBe("2026-12-17T00:00:00.000Z");
  });

  it("reports the rate limit with its reset time", async () => {
    const result = await fetchLive("u", ["a"], async () => response(403, {}, { "x-ratelimit-reset": "1800000000" }), now);
    expect(result).toEqual({ status: "rate-limited", resetAt: 1800000000000 });
  });

  it("reports offline on a network error or a server error", async () => {
    expect(
      await fetchLive("u", ["a"], async () => {
        throw new TypeError("Failed to fetch");
      }),
    ).toEqual({ status: "offline" });
    expect(await fetchLive("u", ["a"], async () => response(500, {}))).toEqual({ status: "offline" });
  });

  it("still returns data when only the activity request fails", async () => {
    const result = await fetchLive("u", ["a"], async (url) => {
      if (url.endsWith("/users/u")) return response(200, { public_repos: 1, followers: 0 });
      if (url.includes("/repos")) return response(200, [rawRepo("a")]);
      throw new TypeError("blocked");
    });
    expect(result.status).toBe("live");
    if (result.status === "live") expect(result.data.activity).toEqual({});
  });
});

describe("cache", () => {
  const data = { repos: normalizeRepos([rawRepo("a")]), publicRepos: 1, followers: 0, activity: {}, fetchedAt: "2026-12-17T00:00:00.000Z" };

  it("returns fresh data and expires old data", () => {
    const storage = memoryStorage();
    writeCache(storage, data, 1_000);
    expect(readCache(storage, 1_000 + CACHE_TTL_MS - 1)).toEqual(data);
    expect(readCache(storage, 1_000 + CACHE_TTL_MS + 1)).toBeNull();
  });

  it("ignores a corrupted entry", () => {
    const storage = memoryStorage();
    storage.setItem(CACHE_KEY, "{not json");
    expect(readCache(storage, 0)).toBeNull();
    storage.setItem(CACHE_KEY, JSON.stringify({ savedAt: "x" }));
    expect(readCache(storage, 0)).toBeNull();
  });

  it("does not throw when storage is blocked", () => {
    const blocked = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(readCache(blocked, 0)).toBeNull();
    expect(() => writeCache(blocked, data, 0)).not.toThrow();
  });
});
