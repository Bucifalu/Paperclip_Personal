import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Project } from "@paperclipai/shared";
import { FolderKanban, Plus } from "lucide-react";
import { Link } from "@/lib/router";
import { Button } from "@/components/ui/button";
import { projectsApi } from "../api/projects";
import { EmptyState } from "../components/EmptyState";
import { PageSkeleton } from "../components/PageSkeleton";
import { StatusBadge } from "../components/StatusBadge";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { useCompany } from "../context/CompanyContext";
import { useDialog } from "../context/DialogContext";
import { queryKeys } from "../lib/queryKeys";
import { formatDate, projectUrl } from "../lib/utils";

function sortProjects(projects: Project[]) {
  return [...projects].sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

export function Projects() {
  const { selectedCompanyId } = useCompany();
  const { openNewProject } = useDialog();
  const { setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs([{ label: "Projects" }]);
  }, [setBreadcrumbs]);

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: queryKeys.projects.list(selectedCompanyId!),
    queryFn: () => projectsApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const sortedProjects = useMemo(() => sortProjects(projects), [projects]);
  const activeProjects = useMemo(
    () => sortedProjects.filter((project) => !["completed", "cancelled"].includes(project.status)),
    [sortedProjects],
  );
  const closedProjects = useMemo(
    () => sortedProjects.filter((project) => ["completed", "cancelled"].includes(project.status)),
    [sortedProjects],
  );

  if (!selectedCompanyId) {
    return <EmptyState icon={FolderKanban} message="Select a company to view projects." />;
  }

  if (isLoading) {
    return <PageSkeleton variant="list" />;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              Projects
            </p>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Active work in one place
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Projects stay tied to objectives, returned artifacts, and the next task that needs motion.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={openNewProject}>
            <Plus className="mr-1 h-4 w-4" />
            Add Project
          </Button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Active</div>
            <div className="mt-2 text-2xl font-semibold text-foreground">{activeProjects.length}</div>
          </div>
          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Completed</div>
            <div className="mt-2 text-2xl font-semibold text-foreground">
              {sortedProjects.filter((project) => project.status === "completed").length}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-background px-4 py-3">
            <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Cancelled</div>
            <div className="mt-2 text-2xl font-semibold text-foreground">
              {sortedProjects.filter((project) => project.status === "cancelled").length}
            </div>
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-destructive">{error.message}</p>}

      {sortedProjects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          message="No projects yet."
          action="Add Project"
          onAction={openNewProject}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Active Projects
              </h2>
            </div>
            <div className="grid gap-3">
              {activeProjects.map((project) => (
                <Link
                  key={project.id}
                  to={projectUrl(project)}
                  className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {project.color ? (
                          <span
                            className="mt-0.5 h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: project.color }}
                          />
                        ) : null}
                        <h3 className="truncate text-base font-medium text-foreground">{project.name}</h3>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {project.description ?? "No objective captured yet."}
                      </p>
                    </div>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span>Updated {formatDate(project.updatedAt)}</span>
                    {project.targetDate ? <span>Target {formatDate(project.targetDate)}</span> : null}
                    <span>{project.workspaces.length} workspaces</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Recently Closed
              </h2>
            </div>
            <div className="rounded-xl border border-border bg-card">
              {closedProjects.length === 0 ? (
                <div className="px-4 py-6 text-sm text-muted-foreground">
                  No completed or cancelled projects yet.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {closedProjects.slice(0, 6).map((project) => (
                    <Link
                      key={project.id}
                      to={projectUrl(project)}
                      className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-accent/30"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-medium text-foreground">{project.name}</div>
                        <div className="text-xs text-muted-foreground">
                          Updated {formatDate(project.updatedAt)}
                        </div>
                      </div>
                      <StatusBadge status={project.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
