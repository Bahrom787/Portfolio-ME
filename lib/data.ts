import profileJson from "@/data/profile.json";
import socialsJson from "@/data/socials.json";
import skillsJson from "@/data/skills.json";
import projectsJson from "@/data/projects.json";
import educationJson from "@/data/education.json";
import experienceJson from "@/data/experience.json";
import achievementsJson from "@/data/achievements.json";
import snapshotJson from "@/data/github-snapshot.json";
import { repoNames } from "@/lib/github";
import type {
  AchievementsData,
  GithubSnapshot,
  Profile,
  Project,
  SkillsData,
  Socials,
  TimelineEntry,
} from "@/types/content";

// All personal content lives in data/*.json. Components never hard-code it.
export const profile = profileJson as Profile;
export const socials = socialsJson as Socials;
export const skills = skillsJson as SkillsData;
export const education = educationJson as TimelineEntry[];
export const experience = experienceJson as TimelineEntry[];
export const achievements = achievementsJson as AchievementsData;
export const githubSnapshot = snapshotJson as GithubSnapshot;

const allProjects = projectsJson as Project[];

/** Projects switched on with `"visible": true`, in file order. */
export const projects: Project[] = allProjects.filter((p) => p.visible);
export const featuredProjects: Project[] = projects.filter((p) => p.featured);

/** Repositories the GitHub block may show: those of visible projects and this site. */
export const shownRepos: string[] = repoNames([...projects.map((p) => p.repo), profile.siteRepo]);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Every technology used by visible projects, most common first. */
export function projectTechnologies(list: Project[] = projects): string[] {
  const counts = new Map<string, number>();
  for (const p of list) for (const t of p.tech) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
}

export interface ContactLink {
  id: "github" | "email" | "telegram" | "linkedin" | "other";
  label: string;
  value: string;
  href: string;
}

/** Only the contacts that are actually filled in data/socials.json. */
export function contactLinks(): ContactLink[] {
  const links: ContactLink[] = [];
  if (socials.email) links.push({ id: "email", label: "Email", value: socials.email, href: `mailto:${socials.email}` });
  if (socials.telegram) {
    const handle = socials.telegram.replace(/^https?:\/\/t\.me\//, "").replace(/^@/, "");
    links.push({ id: "telegram", label: "Telegram", value: `@${handle}`, href: `https://t.me/${handle}` });
  }
  if (socials.github) links.push({ id: "github", label: "GitHub", value: socials.github.replace(/^https?:\/\//, ""), href: socials.github });
  if (socials.linkedin) links.push({ id: "linkedin", label: "LinkedIn", value: socials.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: socials.linkedin });
  for (const o of socials.other) links.push({ id: "other", label: o.label, value: o.url.replace(/^https?:\/\//, ""), href: o.url });
  return links;
}
