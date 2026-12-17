import { Section } from "@/components/ui/section";
import { profile } from "@/lib/data";
import { pick, type Dictionary, type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";

export function About({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  // Only rows with real data are shown; empty fields in data/profile.json stay hidden.
  const facts: { label: string; value: string }[] = [
    { label: dict.about.name, value: profile.fullName || profile.name },
    { label: dict.about.direction, value: pick(profile.role, locale) },
    { label: dict.about.education, value: pick(profile.education, locale) },
    { label: dict.about.location, value: pick(profile.location, locale) },
    { label: dict.about.interests, value: profile.interests.map((i) => pick(i, locale)).join(", ") },
    {
      label: dict.about.languages,
      value: profile.languages.map((l) => `${pick(l.name, locale)}${pick(l.level, locale) ? ` (${pick(l.level, locale)})` : ""}`).join(", "),
    },
    { label: dict.about.goals, value: pick(profile.goals, locale) },
  ].filter((fact) => fact.value);

  return (
    <Section id="about" title={dict.about.title}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div data-reveal className="space-y-5 text-[1.0625rem] leading-relaxed text-text/85 lg:col-span-7 lg:text-lg">
          <p className="font-display text-2xl leading-snug tracking-tight text-text md:text-[1.75rem]">{pick(profile.bio, locale)}</p>
          {profile.about.map((paragraph, index) => (
            <p key={index} className="max-w-[64ch]">
              {pick(paragraph, locale)}
            </p>
          ))}
        </div>
        <aside data-reveal style={{ "--i": 1 } as React.CSSProperties} className="lg:col-span-5">
          <div className="card overflow-hidden">
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- static export, the photo is supplied by the owner
              <img src={asset(profile.photo)} alt={dict.about.photoAlt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
            ) : null}
            <dl className="divide-y divide-line">
              {facts.map((fact) => (
                <div key={fact.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                  <dt className="text-sm text-muted">{fact.label}</dt>
                  <dd className="text-[0.9375rem]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </Section>
  );
}
