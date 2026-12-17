"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PostListItem {
  slug: string;
  href: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  category: string;
  tags: string[];
  readingLabel: string;
  draft: boolean;
}

interface PostListLabels {
  searchLabel: string;
  searchPlaceholder: string;
  allCategories: string;
  noResults: string;
  draft: string;
}

/** Posts with a text search and a topic filter, both in the browser. */
export function PostList({ posts, labels }: { posts: PostListItem[]; labels: PostListLabels }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const categories = [...new Set(posts.map((post) => post.category).filter(Boolean))].sort();

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = posts.filter((post) => {
    if (category && post.category !== category) return false;
    const haystack = `${post.title} ${post.description} ${post.category} ${post.tags.join(" ")}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });

  const pill = (active: boolean) =>
    cn(
      "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
      active ? "border-text bg-text text-bg" : "border-line text-muted hover:border-line-strong hover:text-text",
    );

  return (
    <div>
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <label className="relative block w-full max-w-md">
          <span className="sr-only">{labels.searchLabel}</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={labels.searchPlaceholder}
            className="h-12 w-full rounded-control border border-line bg-surface pl-11 pr-4 text-base outline-none placeholder:text-muted focus-visible:border-accent"
          />
        </label>
        {categories.length > 1 ? (
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={pill(category === null)}>
              {labels.allCategories}
            </button>
            {categories.map((name) => (
              <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(category === name ? null : name)} className={pill(category === name)}>
                {name}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {shown.length ? (
        <ul className="divide-y divide-line border-y border-line">
          {shown.map((post) => (
            <li key={post.slug}>
              <Link href={post.href} className="group grid gap-2 py-7 md:grid-cols-[10rem_1fr] md:gap-8">
                <p className="font-mono text-xs text-muted md:pt-2">
                  <time dateTime={post.date}>{post.dateLabel}</time>
                </p>
                <div>
                  <h2 className="text-2xl font-semibold group-hover:text-accent md:text-3xl">
                    {post.title}
                    {post.draft ? <span className="ml-3 align-middle font-mono text-xs text-amber-500">{labels.draft}</span> : null}
                  </h2>
                  {post.description ? <p className="mt-2 max-w-[64ch] text-muted">{post.description}</p> : null}
                  <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                    {post.category ? <span className="text-text">{post.category}</span> : null}
                    <span>{post.readingLabel}</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="card p-8 text-lg">
          {labels.noResults}
        </p>
      )}
    </div>
  );
}
