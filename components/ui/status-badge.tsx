import { cn } from "@/lib/utils";
import type { ProjectStatus } from "@/types/content";

const tone: Record<ProjectStatus, string> = {
  active: "bg-emerald-500",
  "in-development": "bg-amber-500",
  completed: "bg-blue",
  archived: "bg-muted",
};

export function StatusBadge({ status, label, className }: { status: ProjectStatus; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text", className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", tone[status])} />
      {label}
    </span>
  );
}
