import type { TocItem } from "@/lib/content";
import { cn } from "@/lib/utils";

/** Table of contents built from the headings of an MDX text. */
export function Toc({ items, label, className }: { items: TocItem[]; label: string; className?: string }) {
  if (!items.length) return null;
  return (
    <nav aria-label={label} className={className}>
      <p className="mb-3 text-sm font-medium">{label}</p>
      <ul className="space-y-2 border-l border-line text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={cn("-ml-px block border-l border-transparent py-0.5 text-muted hover:border-accent hover:text-text", item.level === 3 ? "pl-7" : "pl-4")}>
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
