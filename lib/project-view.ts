import { hasCaseStudy } from "@/lib/content";
import { resolveImage, type ResolvedImage } from "@/lib/images";
import { localePath, pick, type Dictionary, type Locale } from "@/lib/i18n";
import type { Project, ProjectStatus } from "@/types/content";

/** Everything a project card needs, already translated — safe to pass to client components. */
export interface ProjectCardData {
  slug: string;
  title: string;
  /** Up to two capital letters of the title, drawn when there is no cover. */
  initials: string;
  tagline: string;
  summary: string;
  status: ProjectStatus;
  statusLabel: string;
  statusNote: string;
  year: number;
  tech: string[];
  repo: string;
  demo: string;
  caseStudyHref: string | null;
  cover: { kind: "screenshot" | "artwork" | "icon"; image: ResolvedImage; alt: string; note: string | null } | null;
}

export function toCardData(project: Project, locale: Locale, dict: Dictionary): ProjectCardData {
  const image = project.cover ? resolveImage(project.slug, project.cover.file) : null;
  return {
    slug: project.slug,
    title: project.title,
    initials: (project.title.match(/\p{Lu}/gu) ?? [project.title[0]]).slice(0, 2).join(""),
    tagline: pick(project.tagline, locale),
    summary: pick(project.summary, locale),
    status: project.status,
    statusLabel: dict.projects.status[project.status],
    statusNote: pick(project.statusNote, locale),
    year: project.year,
    tech: project.tech,
    repo: project.repo,
    demo: project.demo,
    caseStudyHref: project.featured && hasCaseStudy(project.slug) ? localePath(locale, `/projects/${project.slug}`) : null,
    cover:
      project.cover && image
        ? {
            kind: project.cover.kind,
            image,
            alt: pick(project.cover.alt, locale),
            // An honest label when the picture is not a screenshot of the product.
            note: project.cover.kind === "screenshot" ? null : dict.projects.cover[project.cover.kind],
          }
        : null,
  };
}

export interface CardLabels {
  viewCaseStudy: string;
  sourceCode: string;
  liveDemo: string;
  noCover: string;
}

export function cardLabels(dict: Dictionary): CardLabels {
  return {
    viewCaseStudy: dict.actions.viewCaseStudy,
    sourceCode: dict.actions.sourceCode,
    liveDemo: dict.actions.liveDemo,
    noCover: dict.projects.cover.none,
  };
}
