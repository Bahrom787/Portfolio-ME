"use client";

import { useSyncExternalStore } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import { buttonClass } from "@/components/ui/button";
import { filterProjects, filterQuery, parseFilter, type ProjectFilter } from "@/lib/project-filter";
import type { CardLabels, ProjectCardData } from "@/lib/project-view";
import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/content";

interface ExplorerLabels {
  filterTech: string;
  filterStatus: string;
  all: string;
  empty: string;
  reset: string;
  shown: string;
  featured: string;
  more: string;
  status: Record<ProjectStatus, string>;
}

interface ProjectExplorerProps {
  featured: ProjectCardData[];
  others: ProjectCardData[];
  /** Technologies offered as filters (the most common ones). */
  techs: string[];
  labels: ExplorerLabels;
  cardLabels: CardLabels;
}

function FilterGroup<T extends string>({
  legend,
  options,
  value,
  allLabel,
  onChange,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T | null;
  allLabel: string;
  onChange: (value: T | null) => void;
}) {
  const pill = (active: boolean) =>
    cn(
      "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
      active ? "border-text bg-text text-bg" : "border-line text-muted hover:border-line-strong hover:text-text",
    );
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2.5 text-sm text-muted">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={value === null} onClick={() => onChange(null)} className={pill(value === null)}>
          {allLabel}
        </button>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(value === option.value ? null : option.value)}
            className={pill(value === option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

// The filter is kept in the URL (?tech=React&status=active) so a filtered view
// can be shared. The server renders the full list; the query string is read in
// the browser, which keeps every project in the static HTML.
const FILTER_EVENT = "projects:filter";
const subscribe = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  window.addEventListener(FILTER_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(FILTER_EVENT, callback);
  };
};
const getSearch = () => window.location.search;
const getServerSearch = () => "";

/** Project list with filters by technology and status. */
export function ProjectExplorer({ featured, others, techs, labels, cardLabels }: ProjectExplorerProps) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);
  const all = [...featured, ...others];
  const statuses = (Object.keys(labels.status) as ProjectStatus[]).filter((status) => all.some((p) => p.status === status));
  const filter = parseFilter(new URLSearchParams(search), techs, statuses);

  const update = (next: ProjectFilter) => {
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${filterQuery(next)}`);
    window.dispatchEvent(new Event(FILTER_EVENT));
  };

  const shownFeatured = filterProjects(featured, filter);
  const shownOthers = filterProjects(others, filter);
  const total = shownFeatured.length + shownOthers.length;

  return (
    <div>
      <div className="card mb-10 grid gap-6 p-6 md:grid-cols-[1fr_auto]">
        <FilterGroup
          legend={labels.filterTech}
          options={techs.map((tech) => ({ value: tech, label: tech }))}
          value={filter.tech}
          allLabel={labels.all}
          onChange={(tech) => update({ ...filter, tech })}
        />
        <FilterGroup
          legend={labels.filterStatus}
          options={statuses.map((status) => ({ value: status, label: labels.status[status] }))}
          value={filter.status}
          allLabel={labels.all}
          onChange={(status) => update({ ...filter, status })}
        />
      </div>

      <p className="mb-6 text-sm text-muted" role="status">
        {labels.shown}: {total} / {all.length}
      </p>

      {total === 0 ? (
        <div className="card flex flex-col items-start gap-4 p-8">
          <p className="text-lg">{labels.empty}</p>
          <button type="button" onClick={() => update({ tech: null, status: null })} className={buttonClass({ variant: "outline" })}>
            {labels.reset}
          </button>
        </div>
      ) : null}

      {shownFeatured.length ? (
        <section aria-labelledby="featured-title">
          <h2 id="featured-title" className="mb-6 text-2xl font-semibold">
            {labels.featured}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {shownFeatured.map((project, index) => (
              <ProjectCard key={project.slug} project={project} labels={cardLabels} priority={index < 2} />
            ))}
          </div>
        </section>
      ) : null}

      {shownOthers.length ? (
        <section aria-labelledby="more-title" className={cn(shownFeatured.length && "mt-16")}>
          <h2 id="more-title" className="mb-6 text-2xl font-semibold">
            {labels.more}
          </h2>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {shownOthers.map((project) => (
              <ProjectCard key={project.slug} project={project} labels={cardLabels} variant="compact" />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
