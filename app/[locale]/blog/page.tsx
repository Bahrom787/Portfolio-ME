import type { Metadata } from "next";
import { PostList, type PostListItem } from "@/components/blog/post-list";
import { PageHeader } from "@/components/ui/page-header";
import { getPosts } from "@/lib/content";
import { formatDate, getDictionary, localePath, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/blog", title: dict.meta.blogTitle, description: dict.meta.blogDescription, index: getPosts(locale).length > 0 });
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const posts: PostListItem[] = getPosts(locale).map((post) => ({
    slug: post.slug,
    href: localePath(locale, `/blog/${post.slug}`),
    title: post.title,
    description: post.description,
    date: post.date,
    dateLabel: formatDate(post.date, locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
    category: post.category,
    tags: post.tags,
    readingLabel: `${post.readingMinutes} ${dict.blog.readingTime}`,
    draft: post.draft,
  }));

  return (
    <>
      <PageHeader title={dict.blog.title} intro={dict.blog.intro} />
      <div className="container-page pb-24">
        {posts.length ? (
          <PostList
            posts={posts}
            labels={{
              searchLabel: dict.blog.searchLabel,
              searchPlaceholder: dict.blog.searchPlaceholder,
              allCategories: dict.blog.allCategories,
              noResults: dict.blog.noResults,
              draft: dict.blog.draft,
            }}
          />
        ) : (
          // No invented posts: the page says so until the first real one is added.
          <p className="card max-w-2xl p-8 text-lg text-text/85">{dict.blog.empty}</p>
        )}
      </div>
    </>
  );
}
