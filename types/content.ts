import type { Locale } from "@/lib/i18n";

/** A text with translations. English is required, the rest fall back to it. */
export type Localized = { en: string } & Partial<Record<Exclude<Locale, "en">, string>>;

export interface Profile {
  name: string;
  /** Full name for the CV and structured data. Leave empty to use `name`. */
  fullName: string;
  /** One or two letters drawn in the animated logo. */
  monogram: string;
  role: Localized;
  headline: Localized;
  tagline: Localized;
  bio: Localized;
  about: Localized[];
  goals: Localized;
  interests: Localized[];
  /** Spoken languages, e.g. { name: {en:"English"}, level: {en:"B2"} }. */
  languages: { name: Localized; level: Localized }[];
  /** null hides the row. */
  education: Localized | null;
  location: Localized | null;
  /** Path under public/, e.g. "/images/photo.jpg". Empty = no photo shown. */
  photo: string;
  /** Path under public/, e.g. "/documents/cv.pdf". Empty = no download button. */
  cvFile: string;
  githubUsername: string;
  /** Repository of this site; listed in the GitHub block with the projects. */
  siteRepo: string;
}

export interface Socials {
  github: string;
  email: string;
  telegram: string;
  linkedin: string;
  other: { label: string; url: string }[];
}

export type SkillLevelId = "core" | "used" | "exploring";

export interface SkillItem {
  name: string;
  /** simple-icons slug (https://simpleicons.org) or empty for a generic icon. */
  icon: string;
  level: SkillLevelId;
  /** Project slugs where the technology is used; shown as proof. */
  projects?: string[];
}

export interface SkillCategory {
  id: string;
  title: Localized;
  items: SkillItem[];
}

export interface SkillsData {
  levels: Record<SkillLevelId, { label: Localized; hint: Localized }>;
  categories: SkillCategory[];
}

export type ProjectStatus = "active" | "in-development" | "completed" | "archived";

export interface Screenshot {
  /** File name without extension in assets/screenshots/<slug>/ (see `npm run images`). */
  file: string;
  alt: Localized;
  caption?: Localized;
}

/**
 * A number shown on the case study. The group keeps three different things
 * apart: what the data run produced, what the technical tests check, and how
 * good the result actually is.
 */
export interface ProjectFact {
  group: "data" | "tests" | "quality";
  label: Localized;
  value: string;
  note?: Localized;
}

export interface ImageInfo {
  width: number;
  height: number;
  widths: number[];
}

export interface Project {
  slug: string;
  /** false hides the project everywhere without deleting it. */
  visible: boolean;
  /** true puts the project in the home page grid and gives it a case study. */
  featured: boolean;
  title: string;
  tagline: Localized;
  summary: Localized;
  status: ProjectStatus;
  statusNote?: Localized;
  /** Year the repository was created; shown as a plain fact. */
  year: number;
  role: Localized | null;
  tech: string[];
  /** Link to the source code. Empty = no link is shown. */
  repo: string;
  demo: string;
  /** What kind of image the cover is — decides the honest label under it. */
  cover: { kind: "screenshot" | "artwork" | "icon"; file: string; alt: Localized } | null;
  screenshots: Screenshot[];
  features: Localized[];
  facts: ProjectFact[];
}

export interface TimelineEntry {
  id: string;
  /** Free text such as "2026" or "Dec 2026". Empty = no date shown. */
  date: string;
  title: Localized;
  place: Localized | null;
  description: Localized;
  link?: { label: Localized; href: string };
}

export interface Achievement {
  id: string;
  kind: "hackathon" | "education" | "course" | "project" | "award";
  date: string;
  title: Localized;
  description: Localized;
  link?: string;
}

export interface Certificate {
  id: string;
  title: Localized;
  issuer: string;
  date: string;
  /** Image or PDF under public/documents/. */
  file: string;
  url?: string;
}

export interface AchievementsData {
  achievements: Achievement[];
  certificates: Certificate[];
}

export interface GithubRepo {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  fork: boolean;
  createdAt: string;
  pushedAt: string;
}

export interface GithubCommit {
  repo: string;
  sha: string;
  message: string;
  date: string;
  url: string;
}

export interface GithubSnapshot {
  username: string;
  /** ISO time the data was read from GitHub. */
  fetchedAt: string;
  source: "github-api" | "git-clone";
  publicRepos: number;
  followers: number | null;
  repos: GithubRepo[];
  commits: GithubCommit[];
  /** Public events per day (YYYY-MM-DD → count). Empty when unknown. */
  activity: Record<string, number>;
}
