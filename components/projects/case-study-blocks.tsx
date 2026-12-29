import type { MDXComponents } from "mdx/types";
import { Code2, ExternalLink } from "lucide-react";
import { Gallery, type GalleryImage } from "@/components/projects/gallery";
import { buttonClass } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { resolveImage } from "@/lib/images";
import { pick, type Dictionary, type Locale } from "@/lib/i18n";
import type { Project, ProjectFact } from "@/types/content";

/**
 * Blocks that a case study (content/projects/<slug>/<locale>.mdx) can place
 * anywhere in its text: <Role />, <Stack />, <Features />, <Gallery />,
 * <Results />, <Status /> and <Links />. They read data/projects.json, so
 * facts are edited in one place and stay the same in every language.
 */
export function caseStudyComponents(project: Project, locale: Locale, dict: Dictionary): MDXComponents {
  const images: GalleryImage[] = project.screenshots.flatMap((shot) => {
    const image = resolveImage(project.slug, shot.file);
    return image ? [{ image, alt: pick(shot.alt, locale), caption: shot.caption ? pick(shot.caption, locale) : undefined }] : [];
  });

  const groups: { key: ProjectFact["group"]; title: string }[] = [
    { key: "data", title: dict.caseStudy.resultsData },
    { key: "tests", title: dict.caseStudy.resultsTests },
    { key: "quality", title: dict.caseStudy.resultsQuality },
  ];

  return {
    Role: () => (project.role ? <p>{pick(project.role, locale)}</p> : null),

    Stack: () => (
      <ul className="not-prose flex flex-wrap gap-2">
        {project.tech.map((tech) => (
          <li key={tech} className="chip text-[0.8125rem]">
            {tech}
          </li>
        ))}
      </ul>
    ),

    Features: () => (
      <ul>
        {project.features.map((feature, index) => (
          <li key={index}>{pick(feature, locale)}</li>
        ))}
      </ul>
    ),

    Gallery: () =>
      images.length ? (
        <Gallery
          images={images}
          labels={{
            close: dict.actions.close,
            previous: dict.actions.previous,
            next: dict.actions.next,
            openFullscreen: dict.actions.openFullscreen,
          }}
        />
      ) : (
        <p className="not-prose rounded-card border border-dashed border-line-strong p-6 text-[0.9375rem] text-muted">{dict.caseStudy.galleryEmpty}</p>
      ),

    // Data results, technical tests and quality are kept apart on purpose:
    // "115 of 115 checks pass" says nothing about how well a model classifies.
    Results: () => (
      <div className="not-prose space-y-8">
        {groups.map((group) => {
          const facts = project.facts.filter((fact) => fact.group === group.key);
          if (!facts.length) return null;
          return (
            <section key={group.key}>
              <h3 className="mb-3 text-sm text-muted">{group.title}</h3>
              <dl className="grid gap-3 sm:grid-cols-2">
                {facts.map((fact, index) => (
                  <div key={index} className="card flex flex-col-reverse justify-end gap-1.5 p-5">
                    <dt className="text-sm text-muted">
                      {pick(fact.label, locale)}
                      {fact.note ? <span className="mt-1.5 block text-[0.8125rem] leading-snug">{pick(fact.note, locale)}</span> : null}
                    </dt>
                    <dd className="font-display text-3xl font-semibold tracking-tight">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}
      </div>
    ),

    Status: () => (
      <div className="not-prose">
        <StatusBadge status={project.status} label={dict.projects.status[project.status]} />
        {project.statusNote ? <p className="mt-3 max-w-[64ch] text-text/85">{pick(project.statusNote, locale)}</p> : null}
      </div>
    ),

    Links: () => (
      <div className="not-prose flex flex-wrap gap-3">
        {project.repo ? (
          <a href={project.repo} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline" })}>
            <Code2 aria-hidden />
            {dict.actions.sourceCode}
          </a>
        ) : null}
        {project.demo ? (
          <a href={project.demo} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "outline" })}>
            <ExternalLink aria-hidden />
            {dict.actions.liveDemo}
          </a>
        ) : null}
      </div>
    ),
  };
}
