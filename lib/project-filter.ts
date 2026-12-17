import type { ProjectStatus } from "@/types/content";

export interface ProjectFilter {
  tech: string | null;
  status: ProjectStatus | null;
}

interface Filterable {
  tech: string[];
  status: ProjectStatus;
}

export function filterProjects<T extends Filterable>(list: T[], filter: ProjectFilter): T[] {
  return list.filter(
    (project) => (!filter.tech || project.tech.includes(filter.tech)) && (!filter.status || project.status === filter.status),
  );
}

/** Reads ?tech=…&status=… and ignores values that are not offered. */
export function parseFilter(params: URLSearchParams, techs: string[], statuses: ProjectStatus[]): ProjectFilter {
  const tech = params.get("tech");
  const status = params.get("status") as ProjectStatus | null;
  return {
    tech: tech && techs.includes(tech) ? tech : null,
    status: status && statuses.includes(status) ? status : null,
  };
}

export function filterQuery(filter: ProjectFilter): string {
  const params = new URLSearchParams();
  if (filter.tech) params.set("tech", filter.tech);
  if (filter.status) params.set("status", filter.status);
  const query = params.toString();
  return query ? `?${query}` : "";
}
