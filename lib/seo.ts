import type { Metadata } from "next";
import { profile, socials } from "@/lib/data";
import { defaultLocale, locales, localePath, ogLocales, pick, type Locale } from "@/lib/i18n";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import type { Project } from "@/types/content";

interface PageMetaInput {
  locale: Locale;
  /** Path without the language, e.g. "/projects". */
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: "website" | "article" | "profile";
  /** false keeps the page out of search engines, e.g. while it has no content. */
  index?: boolean;
}

/** Title, description, canonical, hreflang, Open Graph and Twitter card for one page. */
export function pageMetadata({ locale, path, title, description, image, type = "website", index = true }: PageMetaInput): Metadata {
  const url = absoluteUrl(localePath(locale, path));
  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [l, absoluteUrl(localePath(l, path))]));
  languages["x-default"] = absoluteUrl(localePath(defaultLocale, path));
  const images = [{ url: absoluteUrl(image ?? "/og.png"), width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    ...(index ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: ogLocales[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocales[l]),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: images.map((i) => i.url) },
  };
}

/** Links that are really filled in — used for schema.org `sameAs`. */
function sameAs(): string[] {
  return [socials.github, socials.linkedin, socials.telegram ? `https://t.me/${socials.telegram.replace(/^@|^https?:\/\/t\.me\//, "")}` : "", ...socials.other.map((o) => o.url)].filter(Boolean);
}

/** schema.org Person. Only facts from data/profile.json — nothing private or unverified. */
export function personJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName || profile.name,
    url: absoluteUrl(localePath(locale)),
    jobTitle: pick(profile.role, locale),
    description: pick(profile.bio, locale),
    ...(profile.photo ? { image: absoluteUrl(profile.photo) } : {}),
    ...(socials.email ? { email: `mailto:${socials.email}` } : {}),
    sameAs: sameAs(),
    knowsAbout: ["Frontend development", "React", "JavaScript", "TypeScript", "Python"],
  };
}

/** schema.org description of a project: software with source code. */
export function projectJsonLd(project: Project, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": project.repo ? ["CreativeWork", "SoftwareSourceCode"] : "CreativeWork",
    name: project.title,
    headline: pick(project.tagline, locale),
    description: pick(project.summary, locale),
    url: absoluteUrl(localePath(locale, `/projects/${project.slug}`)),
    ...(project.repo ? { codeRepository: project.repo } : {}),
    inLanguage: locale,
    keywords: project.tech.join(", "),
    author: { "@type": "Person", name: profile.fullName || profile.name, url: absoluteUrl(localePath(locale)) },
    ...(project.cover && project.cover.kind === "screenshot"
      ? { image: absoluteUrl(`/projects/${project.slug}/${project.cover.file}-800.webp`) }
      : {}),
  };
}

export function jsonLd(data: object): { __html: string } {
  // "<" is escaped so that text from data files can never close the script tag.
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
