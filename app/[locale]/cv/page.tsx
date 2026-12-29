import type { Metadata } from "next";
import { Download } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { PrintButton } from "@/components/ui/print-button";
import { contactLinks, education, experience, featuredProjects, profile, skills } from "@/lib/data";
import { getDictionary, localePath, pick, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl, asset } from "@/lib/site";
import type { TimelineEntry } from "@/types/content";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/cv", title: dict.meta.cvTitle, description: dict.meta.cvDescription, type: "profile" });
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid border-t border-line pt-6">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Entries({ entries, locale }: { entries: TimelineEntry[]; locale: Locale }) {
  return (
    <ul className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.id}>
          <h3 className="font-sans text-base font-semibold tracking-normal">
            {pick(entry.title, locale)}
            {entry.place ? `, ${pick(entry.place, locale)}` : ""}
          </h3>
          {entry.date ? <p className="text-sm text-muted">{entry.date}</p> : null}
          <p className="mt-1 text-[0.9375rem]">{pick(entry.description, locale)}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * One-column CV with plain headings and text, so applicant tracking systems
 * can read it and the browser prints it cleanly (see @media print in globals.css).
 */
export default async function CvPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const links = contactLinks();
  const portfolioUrl = absoluteUrl(localePath(locale));

  return (
    <div className="container-page pb-24 pt-28 md:pt-36">
      <div className="no-print mb-10 flex flex-wrap items-center gap-3">
        <PrintButton label={dict.cv.print} hint={dict.cv.printHint} />
        {profile.cvFile ? (
          <a href={asset(profile.cvFile)} download className={buttonClass({ variant: "outline" })}>
            <Download aria-hidden />
            {dict.actions.downloadCv}
          </a>
        ) : null}
        <p className="basis-full text-sm text-muted">{dict.cv.printHint}</p>
      </div>

      <article className="card mx-auto max-w-[52rem] space-y-8 p-7 md:p-12 print:max-w-none print:border-0 print:p-0">
        <header>
          <h1 className="text-4xl font-semibold md:text-5xl">{profile.fullName || profile.name}</h1>
          <p className="mt-2 text-xl text-muted">{pick(profile.role, locale)}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
            {links.map((link) => (
              <li key={link.href}>
                <span className="text-muted">{link.label}: </span>
                <a href={link.href} className="link-underline">
                  {link.value}
                </a>
              </li>
            ))}
            <li>
              <span className="text-muted">{dict.cv.portfolio}: </span>
              <a href={portfolioUrl} className="link-underline">
                {portfolioUrl.replace(/^https?:\/\//, "")}
              </a>
            </li>
          </ul>
        </header>

        <Block title={dict.cv.summary}>
          <p>{pick(profile.bio, locale)}</p>
          <p className="mt-3">{pick(profile.goals, locale)}</p>
        </Block>

        <Block title={dict.cv.skills}>
          <dl className="space-y-2">
            {skills.categories.map((category) => (
              <div key={category.id} className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-4">
                <dt className="text-muted">{pick(category.title, locale)}</dt>
                <dd>{category.items.map((item) => item.name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block title={dict.cv.projects}>
          <ul className="space-y-5">
            {featuredProjects.map((project) => (
              <li key={project.slug} className="break-inside-avoid">
                <h3 className="font-sans text-base font-semibold tracking-normal">
                  {project.title} <span className="font-normal text-muted">({project.year})</span>
                </h3>
                <p className="mt-1 text-[0.9375rem]">{pick(project.summary, locale)}</p>
                <p className="mt-1 text-sm text-muted">{project.tech.join(", ")}</p>
                {project.repo ? (
                  <p className="mt-1 text-sm">
                    <a href={project.repo} className="link-underline">
                      {project.repo.replace(/^https?:\/\//, "")}
                    </a>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Block>

        {experience.length ? (
          <Block title={dict.cv.experience}>
            <Entries entries={experience} locale={locale} />
          </Block>
        ) : null}

        {education.length ? (
          <Block title={dict.cv.education}>
            <Entries entries={education} locale={locale} />
          </Block>
        ) : null}

        {profile.languages.length ? (
          <Block title={dict.cv.languages}>
            <p>
              {profile.languages
                .map((l) => `${pick(l.name, locale)}${pick(l.level, locale) ? ` (${pick(l.level, locale)})` : ""}`)
                .join(", ")}
            </p>
          </Block>
        ) : null}
      </article>
    </div>
  );
}
