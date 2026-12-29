import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import { caseStudyComponents } from "@/components/projects/case-study-blocks";
import { Toc } from "@/components/projects/toc";
import { buttonClass } from "@/components/ui/button";
import { Picture } from "@/components/ui/picture";
import { StatusBadge } from "@/components/ui/status-badge";
import { getCaseStudy, hasCaseStudy } from "@/lib/content";
import { featuredProjects, getProject } from "@/lib/data";
import { resolveImage } from "@/lib/images";
import { getDictionary, localePath, pick, type Locale } from "@/lib/i18n";
import { renderMdx } from "@/lib/mdx";
import { jsonLd, pageMetadata, projectJsonLd } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return featuredProjects.filter((project) => hasCaseStudy(project.slug)).map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    locale,
    path: `/projects/${slug}`,
    title: `${project.title}: ${pick(project.tagline, locale)}`,
    description: pick(project.summary, locale),
    type: "article",
  });
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  const doc = project ? getCaseStudy(slug, locale) : null;
  if (!project || !doc) notFound();

  const dict = getDictionary(locale);
  const content = await renderMdx(doc.source, caseStudyComponents(project, locale, dict));
  const cover = project.cover?.kind === "screenshot" ? resolveImage(project.slug, project.cover.file) : null;

  return (
    <article className="container-page pb-24 pt-28 md:pt-36">
      <Link href={localePath(locale, "/projects")} className="inline-flex items-center gap-2 text-sm text-muted hover:text-text">
        <ArrowLeft aria-hidden className="size-4" />
        {dict.actions.backToProjects}
      </Link>

      <header className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <StatusBadge status={project.status} label={dict.projects.status[project.status]} />
            <span className="font-mono text-xs text-muted">{project.year}</span>
          </div>
          <h1 className="text-[clamp(2.5rem,6.5vw,5.5rem)] font-semibold leading-none tracking-[-0.035em]">{project.title}</h1>
          <p className="mt-5 max-w-[30ch] font-display text-2xl leading-snug tracking-tight text-text/70 md:text-3xl">{pick(project.tagline, locale)}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
              <Code2 aria-hidden />
              {dict.actions.sourceCode}
            </a>
          ) : null}
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "secondary" })}>
              <ExternalLink aria-hidden />
              {dict.actions.liveDemo}
            </a>
          ) : null}
        </div>
      </header>

      <p className="mt-10 max-w-[68ch] text-lg leading-relaxed text-text/85 md:text-xl">{pick(project.summary, locale)}</p>

      {cover && project.cover ? (
        <div className="card mt-12 overflow-hidden">
          <Picture image={cover} alt={pick(project.cover.alt, locale)} sizes="(min-width: 1280px) 1150px, 100vw" priority imgClassName="h-auto w-full" />
        </div>
      ) : null}

      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Toc items={doc.toc.filter((item) => item.level === 2)} label={dict.caseStudy.onThisPage} className="lg:sticky lg:top-28" />
        </aside>
        <div className="lg:col-span-9">
          {doc.locale !== locale ? (
            <p className="mb-8 rounded-control border border-line bg-surface px-4 py-3 text-sm text-muted">{dict.caseStudy.fallbackNotice}</p>
          ) : null}
          <div lang={doc.locale} className="prose prose-site prose-lg">
            {content}
          </div>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(projectJsonLd(project, locale))} />
    </article>
  );
}
