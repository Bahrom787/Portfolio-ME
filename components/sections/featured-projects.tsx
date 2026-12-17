import Link from "next/link";
import { ProjectCard } from "@/components/projects/project-card";
import { buttonClass } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { featuredProjects } from "@/lib/data";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cardLabels, toCardData } from "@/lib/project-view";

// Bento layout on a six-column grid: 4 + 2, then 3 + 3, repeating.
const spans = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-3", "lg:col-span-3"];

export function FeaturedProjects({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const labels = cardLabels(dict);
  return (
    <Section id="projects" title={dict.projects.title} intro={dict.projects.intro}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {featuredProjects.map((project, index) => (
          <div key={project.slug} data-reveal style={{ "--i": index % 2 } as React.CSSProperties} className={spans[index % spans.length]}>
            <ProjectCard project={toCardData(project, locale, dict)} labels={labels} beam={index === 0} className="h-full" />
          </div>
        ))}
      </div>
      <div data-reveal className="mt-10">
        <Link href={localePath(locale, "/projects")} className={buttonClass({ variant: "outline" })}>
          {dict.actions.allProjects}
        </Link>
      </div>
    </Section>
  );
}
