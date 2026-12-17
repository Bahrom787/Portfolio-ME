import Link from "next/link";
import { Section } from "@/components/ui/section";
import { TechIcon } from "@/components/ui/tech-icon";
import { getProject, skills } from "@/lib/data";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { SkillItem, SkillLevelId } from "@/types/content";

// How a level looks. No percentages: a level says how a technology is used.
const marker: Record<SkillLevelId, string> = {
  core: "bg-accent",
  used: "border border-accent",
  exploring: "border border-dashed border-muted",
};

function SkillChip({ item, locale, dict }: { item: SkillItem; locale: Locale; dict: Dictionary }) {
  const level = pick(skills.levels[item.level].label, locale);
  const usedIn = (item.projects ?? []).map((slug) => getProject(slug)).filter((p) => p !== undefined);
  const proof = usedIn.length ? `${dict.skills.usedIn}: ${usedIn.map((p) => p.title).join(", ")}` : undefined;
  const body = (
    <>
      <TechIcon slug={item.icon} className="size-[1.15rem] shrink-0" />
      <span>{item.name}</span>
      <span aria-hidden className={cn("ml-0.5 size-1.5 shrink-0 rounded-full", marker[item.level])} />
      <span className="sr-only">
        — {level}
        {proof ? `. ${proof}` : ""}
      </span>
    </>
  );
  const className =
    "inline-flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm transition-colors";
  const target = usedIn.find((p) => p.featured);
  return target ? (
    <Link href={localePath(locale, `/projects/${target.slug}`)} title={proof} className={cn(className, "hover:border-line-strong")}>
      {body}
    </Link>
  ) : (
    <span className={className}>{body}</span>
  );
}

export function Skills({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const levels = (Object.keys(skills.levels) as SkillLevelId[]).filter((id) =>
    skills.categories.some((category) => category.items.some((item) => item.level === id)),
  );
  // Bento layout on a six-column grid: richer categories get wider tiles and
  // `grid-flow-dense` lets small tiles fill the gaps.
  const span = (count: number) => (count >= 8 ? "md:col-span-4" : count >= 5 ? "md:col-span-3" : "md:col-span-2");

  return (
    <Section id="skills" title={dict.skills.title} intro={dict.skills.intro}>
      <ul data-reveal className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        {levels.map((id) => (
          <li key={id} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2 rounded-full", marker[id])} />
            <span className="text-text">{pick(skills.levels[id].label, locale)}</span>
            <span className="hidden sm:inline">— {pick(skills.levels[id].hint, locale)}</span>
          </li>
        ))}
      </ul>
      <div className="grid grid-flow-dense gap-4 md:grid-cols-6">
        {skills.categories.map((category, index) => (
          <section
            key={category.id}
            data-reveal
            style={{ "--i": index % 3 } as React.CSSProperties}
            aria-labelledby={`skill-${category.id}`}
            className={cn("card spotlight p-6", span(category.items.length))}
          >
            <h3 id={`skill-${category.id}`} className="mb-4 text-lg font-semibold">
              {pick(category.title, locale)}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {category.items.map((item) => (
                <li key={item.name}>
                  <SkillChip item={item} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Section>
  );
}
