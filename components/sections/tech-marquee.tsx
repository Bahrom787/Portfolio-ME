import { TechIcon } from "@/components/ui/tech-icon";
import { skills } from "@/lib/data";

/** A quiet strip of the stack under the hero. Pauses on hover; static with reduced motion. */
export function TechMarquee() {
  const seen = new Set<string>();
  const items = skills.categories
    .flatMap((category) => category.items)
    .filter((item) => item.icon && !seen.has(item.name) && seen.add(item.name));
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2.5 text-sm text-muted">
          <TechIcon slug={item.icon} className="size-5 opacity-80" />
          {item.name}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="border-y border-line py-5">
      <div className="marquee" data-loop>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
