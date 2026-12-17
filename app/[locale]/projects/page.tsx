import type { Metadata } from "next";
import { ProjectExplorer } from "@/components/projects/project-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { projects, projectTechnologies } from "@/lib/data";
import { getDictionary, type Locale } from "@/lib/i18n";
import { cardLabels, toCardData } from "@/lib/project-view";
import { pageMetadata } from "@/lib/seo";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return pageMetadata({ locale, path: "/projects", title: dict.meta.projectsTitle, description: dict.meta.projectsDescription });
}

export default async function ProjectsPage({ params }: PageProps) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const cards = projects.map((project) => ({ featured: project.featured, card: toCardData(project, locale, dict) }));
  const featured = cards.filter((c) => c.featured && c.card.caseStudyHref).map((c) => c.card);
  const others = cards.filter((c) => !(c.featured && c.card.caseStudyHref)).map((c) => c.card);

  return (
    <>
      <PageHeader title={dict.projects.title} intro={dict.projects.intro} />
      <div className="container-page pb-24">
        <ProjectExplorer
            featured={featured}
            others={others}
            techs={projectTechnologies().slice(0, 10)}
            cardLabels={cardLabels(dict)}
            labels={{
              filterTech: dict.projects.filterTech,
              filterStatus: dict.projects.filterStatus,
              all: dict.projects.all,
              empty: dict.projects.empty,
              reset: dict.projects.reset,
              shown: dict.projects.shown,
              featured: dict.projects.featured,
              more: dict.projects.more,
              status: dict.projects.status,
            }}
        />
      </div>
    </>
  );
}
