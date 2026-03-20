import type { Project } from "@paperclipai/shared";
import { Link } from "@/lib/router";
import { StatusBadge } from "./StatusBadge";
import { formatDate, projectUrl } from "../lib/utils";

interface ActiveProjectListProps {
  projects: Project[];
}

export function ActiveProjectList({ projects }: ActiveProjectListProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Active Projects
          </p>
          <h2 className="mt-2 text-lg font-semibold text-foreground">Keep work anchored to objectives</h2>
        </div>
        <div className="text-sm text-muted-foreground">{projects.length} active</div>
      </div>

      {projects.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-border px-4 py-4 text-sm text-muted-foreground">
          No active projects yet.
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={projectUrl(project)}
              className="block rounded-lg border border-border bg-background px-4 py-4 transition-colors hover:bg-accent/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {project.color ? (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                    ) : null}
                    <h3 className="truncate text-sm font-medium text-foreground">{project.name}</h3>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {project.description ?? "No project objective captured yet."}
                  </p>
                </div>
                <StatusBadge status={project.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span>Updated {formatDate(project.updatedAt)}</span>
                {project.targetDate ? <span>Target {formatDate(project.targetDate)}</span> : null}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
