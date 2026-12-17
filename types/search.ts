export interface SearchItem {
  group: "pages" | "projects" | "posts";
  title: string;
  subtitle?: string;
  href: string;
  /** Extra words that should match in search (technologies, tags). */
  keywords?: string[];
}

export interface CopyItem {
  label: string;
  value: string;
}
