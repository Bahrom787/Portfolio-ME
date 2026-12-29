import Link from "next/link";
import { ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import { Picture } from "@/components/ui/picture";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import type { CardLabels, ProjectCardData } from "@/lib/project-view";

interface ProjectCardProps {
  project: ProjectCardData;
  labels: CardLabels;
  /** "feature" = large bento tile with a picture, "compact" = text-only row. */
  variant?: "feature" | "compact";
  /** Animated border for the lead project. */
  beam?: boolean;
  priority?: boolean;
  className?: string;
}

function Cover({ project, labels, priority }: { project: ProjectCardData; labels: CardLabels; priority?: boolean }) {
  const cover = project.cover;
  if (!cover) {
    // No picture to show: the initials keep the grid even and the label says why.
    return (
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden border-b border-line bg-[radial-gradient(80%_90%_at_50%_0%,rgb(82_113_255/0.28),transparent_70%)]">
        <span aria-hidden className="font-display text-7xl font-semibold tracking-tight text-text/70">
          {project.initials}
        </span>
        <p className="absolute inset-x-4 bottom-3 text-center text-xs text-muted">{labels.noCover}</p>
      </div>
    );
  }
  if (cover.kind === "icon") {
    return (
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden bg-[radial-gradient(80%_90%_at_50%_0%,rgb(82_113_255/0.28),transparent_70%)]">
        <Picture
          image={cover.image}
          alt={cover.alt}
          sizes="160px"
          priority={priority}
          imgClassName="size-28 drop-shadow-[0_18px_30px_rgb(40_60_200/0.45)] transition-transform duration-500 ease-out group-hover:scale-105 md:size-32"
        />
        {cover.note ? <p className="absolute inset-x-4 bottom-3 text-center text-xs text-muted">{cover.note}</p> : null}
      </div>
    );
  }
  return (
    <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-surface-2">
      <Picture
        image={cover.image}
        alt={cover.alt}
        sizes="(min-width: 1024px) 720px, 100vw"
        priority={priority}
        className="size-full"
        imgClassName={cn(
          "size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]",
          cover.kind === "artwork" ? "object-left" : "object-top",
        )}
      />
      {cover.note ? (
        <p className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white backdrop-blur-sm">{cover.note}</p>
      ) : null}
    </div>
  );
}

export function ProjectCard({ project, labels, variant = "feature", beam = false, priority, className }: ProjectCardProps) {
  const titleId = `project-${project.slug}`;
  return (
    <article
      id={project.slug}
      aria-labelledby={titleId}
      data-loop={beam ? "" : undefined}
      className={cn(
        "card spotlight group flex scroll-mt-28 flex-col overflow-hidden transition-[border-color,transform] duration-300 hover:border-line-strong",
        beam && "beam",
        className,
      )}
    >
      {variant === "feature" ? <Cover project={project} labels={labels} priority={priority} /> : null}
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 id={titleId} className="text-2xl font-semibold">
            {project.caseStudyHref ? (
              <Link href={project.caseStudyHref} className="after:absolute after:inset-0 after:content-['']">
                {project.title}
              </Link>
            ) : (
              project.title
            )}
          </h3>
          <StatusBadge status={project.status} label={project.statusLabel} className="relative z-10" />
        </div>
        <p className="max-w-[60ch] text-[0.9375rem] text-muted">{variant === "feature" ? project.tagline : project.summary}</p>
        {variant === "compact" && project.statusNote ? <p className="max-w-[60ch] text-sm">{project.statusNote}</p> : null}
        <ul className="flex flex-wrap gap-1.5">
          {project.tech.slice(0, variant === "feature" ? 6 : 8).map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm">
          {project.caseStudyHref ? (
            <Link href={project.caseStudyHref} className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline" aria-describedby={titleId}>
              {labels.viewCaseStudy}
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          ) : null}
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-text" aria-describedby={titleId}>
              <Code2 aria-hidden className="size-4" />
              {labels.sourceCode}
            </a>
          ) : null}
          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-muted hover:text-text" aria-describedby={titleId}>
              <ExternalLink aria-hidden className="size-4" />
              {labels.liveDemo}
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
