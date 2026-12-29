import Link from "next/link";
import { Section } from "@/components/ui/section";
import { education, experience } from "@/lib/data";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import type { TimelineEntry } from "@/types/content";

function Timeline({ entries, locale, label }: { entries: TimelineEntry[]; locale: Locale; label: string }) {
  return (
    <ol aria-label={label} className="relative ml-1.5 border-l border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="relative pb-9 pl-7 last:pb-0">
          <span aria-hidden className="absolute -left-[5px] top-2 size-[9px] rounded-full border-2 border-accent bg-bg" />
          {/* Dates are shown only when they are filled in data/*.json */}
          {entry.date ? <p className="mb-1 font-mono text-xs text-muted">{entry.date}</p> : null}
          <h4 className="text-lg font-semibold">{pick(entry.title, locale)}</h4>
          {entry.place ? <p className="text-sm text-muted">{pick(entry.place, locale)}</p> : null}
          <p className="mt-2 max-w-[56ch] text-[0.9375rem] text-text/80">{pick(entry.description, locale)}</p>
          {entry.link ? (
            <Link
              href={/^https?:/.test(entry.link.href) ? entry.link.href : localePath(locale, entry.link.href)}
              className="link-underline mt-2 inline-block text-sm text-accent"
            >
              {pick(entry.link.label, locale)}
            </Link>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

export function Journey({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  if (!experience.length && !education.length) return null;
  return (
    <Section id="journey" title={education.length ? dict.journey.title : dict.journey.experience}>
      <div className={education.length ? "grid gap-12 lg:grid-cols-2 lg:gap-16" : "max-w-3xl"}>
        {experience.length ? (
          <div data-reveal>
            {education.length ? <h3 className="mb-6 text-sm text-muted">{dict.journey.experience}</h3> : null}
            <Timeline entries={experience} locale={locale} label={dict.journey.experience} />
          </div>
        ) : null}
        {education.length ? (
          <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
            <h3 className="mb-6 text-sm text-muted">{dict.journey.education}</h3>
            <Timeline entries={education} locale={locale} label={dict.journey.education} />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
