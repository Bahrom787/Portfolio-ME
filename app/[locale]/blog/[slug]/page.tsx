import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Toc } from "@/components/projects/toc";
import { getPost, getPosts } from "@/lib/content";
import { profile } from "@/lib/data";
import { defaultLocale, formatDate, getDictionary, localePath, type Locale } from "@/lib/i18n";
import { renderMdx } from "@/lib/mdx";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

type PageProps = { params: Promise<{ locale: Locale; slug: string }> };

// A static export needs at least one path per dynamic route. While the blog is
// empty this placeholder is generated and simply answers "not found".
const EMPTY = "no-posts-yet";

export function generateStaticParams() {
  const posts = getPosts(defaultLocale);
  return posts.length ? posts.map((post) => ({ slug: post.slug })) : [{ slug: EMPTY }];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(slug, locale);
  if (!post) return { robots: { index: false } };
  return pageMetadata({ locale, path: `/blog/${slug}`, title: post.title, description: post.description, type: "article" });
}

export default async function PostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const post = getPost(slug, locale);
  if (!post) notFound();

  const dict = getDictionary(locale);
  const content = await renderMdx(post.source);
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    inLanguage: post.locale,
    url: absoluteUrl(localePath(locale, `/blog/${slug}`)),
    author: { "@type": "Person", name: profile.fullName || profile.name },
    keywords: post.tags.join(", "),
  };

  return (
    <article className="container-page pb-24 pt-28 md:pt-36">
      <Link href={localePath(locale, "/blog")} className="inline-flex items-center gap-2 text-sm text-muted hover:text-text">
        <ArrowLeft aria-hidden className="size-4" />
        {dict.actions.backToBlog}
      </Link>
      <header className="mt-8 max-w-4xl">
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          {post.category ? <span className="text-text">{post.category}</span> : null}
          <time dateTime={post.date}>{formatDate(post.date, locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time>
          <span>
            {post.readingMinutes} {dict.blog.readingTime}
          </span>
        </p>
        <h1 className="mt-4 text-[clamp(2.25rem,5.5vw,4.5rem)] font-semibold tracking-[-0.03em]">{post.title}</h1>
        {post.description ? <p className="mt-5 max-w-[60ch] text-xl text-text/75">{post.description}</p> : null}
      </header>
      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Toc items={post.toc} label={dict.blog.toc} className="lg:sticky lg:top-28" />
        </aside>
        <div lang={post.locale} className="prose prose-site prose-lg lg:col-span-9">
          {content}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(article)} />
    </article>
  );
}
