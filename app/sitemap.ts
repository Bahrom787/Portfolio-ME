import type { MetadataRoute } from "next";
import { getPosts, hasCaseStudy } from "@/lib/content";
import { featuredProjects } from "@/lib/data";
import { defaultLocale, locales, localePath } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts(defaultLocale);
  const paths: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/projects", priority: 0.9 },
    ...featuredProjects.filter((p) => hasCaseStudy(p.slug)).map((p) => ({ path: `/projects/${p.slug}`, priority: 0.8 })),
    { path: "/cv", priority: 0.7 },
    { path: "/contact", priority: 0.6 },
    // An empty blog has nothing to find; it joins the sitemap with the first post.
    ...(posts.length ? [{ path: "/blog", priority: 0.5 }] : []),
    ...posts.map((post) => ({ path: `/blog/${post.slug}`, priority: 0.6 })),
  ];
  return paths.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, path)),
      changeFrequency: "monthly" as const,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(localePath(l, path))])) },
    })),
  );
}
