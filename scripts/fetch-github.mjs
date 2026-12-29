// Refreshes data/github-snapshot.json from the public GitHub API.
//   npm run github:sync
// The site is static, so this snapshot is what visitors see first; the browser
// then tries to refresh it (components/github/dashboard.tsx).
// Optional GITHUB_TOKEN (build environment only) raises the rate limit.
// If GitHub is unreachable or the limit is hit, the old snapshot is kept.
import fs from "node:fs/promises";
import path from "node:path";

const FILE = path.resolve("data/github-snapshot.json");
const profile = JSON.parse(await fs.readFile(path.resolve("data/profile.json"), "utf8"));
const projects = JSON.parse(await fs.readFile(path.resolve("data/projects.json"), "utf8"));
// Only what the site presents: other repositories of the account stay out of the pages.
const shown = new Set(
  [...projects.filter((p) => p.visible).map((p) => p.repo), profile.siteRepo]
    .filter(Boolean)
    .map((url) => url.replace(/\/+$/, "").split("/").pop().toLowerCase()),
);
const user = profile.githubUsername;
const token = process.env.GITHUB_TOKEN;

async function api(pathname) {
  const res = await fetch(`https://api.github.com${pathname}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-me-sync",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const reset = res.headers.get("x-ratelimit-reset");
    const limited = res.headers.get("x-ratelimit-remaining") === "0";
    throw new Error(
      limited && reset
        ? `rate limit reached, resets at ${new Date(Number(reset) * 1000).toISOString()}`
        : `GitHub answered ${res.status} for ${pathname}`,
    );
  }
  return res.json();
}

try {
  const [account, rawRepos, events] = await Promise.all([
    api(`/users/${user}`),
    api(`/users/${user}/repos?per_page=100&sort=pushed`),
    api(`/users/${user}/events/public?per_page=100`).catch(() => []),
  ]);

  const repos = rawRepos.filter((r) => shown.has(r.name.toLowerCase())).map((r) => ({
    name: r.name,
    description: r.description,
    url: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count,
    fork: r.fork,
    createdAt: r.created_at,
    pushedAt: r.pushed_at,
  }));

  const commits = [];
  for (const repo of repos.filter((r) => !r.fork).slice(0, 6)) {
    try {
      const list = await api(`/repos/${user}/${repo.name}/commits?per_page=2`);
      for (const c of list) {
        commits.push({
          repo: repo.name,
          sha: c.sha,
          message: c.commit.message.split("\n")[0],
          date: c.commit.committer?.date ?? c.commit.author?.date,
          url: c.html_url,
        });
      }
    } catch {
      // an empty repository answers 409 — skip it
    }
  }
  commits.sort((a, b) => (a.date < b.date ? 1 : -1));

  const activity = {};
  for (const e of events) {
    const day = String(e.created_at).slice(0, 10);
    activity[day] = (activity[day] ?? 0) + 1;
  }

  const snapshot = {
    username: user,
    fetchedAt: new Date().toISOString(),
    source: "github-api",
    publicRepos: account.public_repos,
    followers: account.followers,
    repos,
    commits: commits.slice(0, 8),
    activity,
  };
  await fs.writeFile(FILE, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`GitHub snapshot updated: ${repos.length} repositories, ${commits.length} commits.`);
} catch (error) {
  console.warn(`GitHub snapshot NOT updated (${error.message}). Keeping the existing file.`);
}
