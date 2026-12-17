import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { defaultLocale, type Locale } from "@/lib/i18n";

// Long-form texts live in content/ as MDX:
//   content/projects/<slug>/<locale>.mdx   — case studies
//   content/blog/<slug>/<locale>.mdx       — blog posts
// A missing translation falls back to English. Folders that start with "_"
// are ignored, so templates can sit next to real content.

const CONTENT_DIR = path.join(process.cwd(), "content");

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface LoadedDoc {
  source: string;
  data: Record<string, unknown>;
  /** Language of the text that was actually found. */
  locale: Locale;
  toc: TocItem[];
}

function readDoc(dir: string, locale: Locale): LoadedDoc | null {
  for (const candidate of [locale, defaultLocale]) {
    const file = path.join(dir, `${candidate}.mdx`);
    if (!fs.existsSync(file)) continue;
    const { content, data } = matter(fs.readFileSync(file, "utf8"));
    return { source: content, data, locale: candidate, toc: extractToc(content) };
  }
  return null;
}

/** Headings (## and ###) with the same ids that rehype-slug generates. */
export function extractToc(markdown: string): TocItem[] {
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const text = match[2].replace(/[*_`]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
    toc.push({ id: slugger.slug(text), text, level: match[1].length as 2 | 3 });
  }
  return toc;
}

export function getCaseStudy(slug: string, locale: Locale): LoadedDoc | null {
  return readDoc(path.join(CONTENT_DIR, "projects", slug), locale);
}

export function hasCaseStudy(slug: string): boolean {
  return fs.existsSync(path.join(CONTENT_DIR, "projects", slug, `${defaultLocale}.mdx`));
}

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date, e.g. 2026-12-17 */
  date: string;
  category: string;
  tags: string[];
  draft: boolean;
  readingMinutes: number;
  /** Language of the text that was found (may differ from the page language). */
  locale: Locale;
}

export interface Post extends PostMeta {
  source: string;
  toc: TocItem[];
}

const showDrafts = process.env.NODE_ENV === "development" || process.env.SHOW_DRAFTS === "1";

function toPost(slug: string, doc: LoadedDoc): Post {
  const d = doc.data;
  const words = doc.source.split(/\s+/).filter(Boolean).length;
  const rawDate = d.date instanceof Date ? d.date.toISOString().slice(0, 10) : String(d.date ?? "");
  return {
    slug,
    title: String(d.title ?? slug),
    description: String(d.description ?? ""),
    date: rawDate,
    category: String(d.category ?? ""),
    tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
    draft: Boolean(d.draft),
    readingMinutes: Math.max(1, Math.round(words / 200)),
    locale: doc.locale,
    source: doc.source,
    toc: doc.toc,
  };
}

/** Published posts for a language, newest first. Drafts appear only in `npm run dev`. */
export function getPosts(locale: Locale): Post[] {
  const dir = path.join(CONTENT_DIR, "blog");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => {
      const doc = readDoc(path.join(dir, entry.name), locale);
      return doc ? toPost(entry.name, doc) : null;
    })
    .filter((post): post is Post => post !== null && (showDrafts || !post.draft))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string, locale: Locale): Post | null {
  return getPosts(locale).find((post) => post.slug === slug) ?? null;
}
