import { getPosts } from "@/lib/content";
import { contactLinks, education, projects } from "@/lib/data";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import type { CopyItem, SearchItem } from "@/types/search";

/** Everything the command palette can find, for one language. Built at build time. */
export function buildSearchItems(locale: Locale, dict: Dictionary): SearchItem[] {
  const posts = getPosts(locale);
  const pages: SearchItem[] = [
    { group: "pages", title: dict.nav.home, href: localePath(locale) },
    { group: "pages", title: dict.nav.about, href: localePath(locale, "/#about") },
    { group: "pages", title: dict.nav.skills, href: localePath(locale, "/#skills") },
    { group: "pages", title: dict.nav.projects, href: localePath(locale, "/projects") },
    { group: "pages", title: education.length ? dict.journey.title : dict.journey.experience, href: localePath(locale, "/#journey") },
    { group: "pages", title: dict.nav.achievements, href: localePath(locale, "/#achievements") },
    { group: "pages", title: dict.nav.github, href: localePath(locale, "/#github") },
    ...(posts.length ? [{ group: "pages" as const, title: dict.nav.blog, href: localePath(locale, "/blog") }] : []),
    { group: "pages", title: dict.nav.cv, href: localePath(locale, "/cv") },
    { group: "pages", title: dict.nav.contact, href: localePath(locale, "/contact") },
  ];
  return [
    ...pages,
    ...projects.map<SearchItem>((p) => ({
      group: "projects",
      title: p.title,
      subtitle: pick(p.tagline, locale),
      href: p.featured ? localePath(locale, `/projects/${p.slug}`) : localePath(locale, `/projects#${p.slug}`),
      keywords: p.tech,
    })),
    ...posts.map<SearchItem>((post) => ({
      group: "posts",
      title: post.title,
      subtitle: post.description,
      href: localePath(locale, `/blog/${post.slug}`),
      keywords: [post.category, ...post.tags],
    })),
  ];
}

export function buildCopyItems(): CopyItem[] {
  return contactLinks().map((link) => ({ label: link.label, value: link.id === "email" ? link.value : link.href }));
}
