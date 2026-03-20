import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ActivityEvent, Issue, Project } from "@paperclipai/shared";
import { Home as HomeIcon } from "lucide-react";
import { activityApi } from "../api/activity";
import { brainApi } from "../api/brain";
import { dashboardApi } from "../api/dashboard";
import { issuesApi } from "../api/issues";
import { projectsApi } from "../api/projects";
import { ActiveProjectList } from "../components/ActiveProjectList";
import { EmptyState } from "../components/EmptyState";
import { PageSkeleton } from "../components/PageSkeleton";
import { RecentArtifactsPanel, type RecentArtifactItem } from "../components/RecentArtifactsPanel";
import { RelevantMemoryPanel } from "../components/RelevantMemoryPanel";
import { TodayPanel } from "../components/TodayPanel";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { useCompany } from "../context/CompanyContext";
import { queryKeys } from "../lib/queryKeys";
import { issueUrl } from "../lib/utils";

function sortByUpdated<T extends { updatedAt: Date | string }>(items: T[]) {
  return [...items].sort(
    (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
  );
}

function getTasksNeedingAttention(issues: Issue[]) {
  const rankedStatuses = new Map<string, number>([
    ["blocked", 0],
    ["in_review", 1],
    ["in_progress", 2],
    ["todo", 3],
    ["backlog", 4],
  ]);

  return [...issues]
    .filter((issue) => !["done", "cancelled"].includes(issue.status))
    .sort((left, right) => {
      const leftRank = rankedStatuses.get(left.status) ?? 9;
      const rightRank = rankedStatuses.get(right.status) ?? 9;
      if (leftRank !== rightRank) return leftRank - rightRank;
      return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
    })
    .slice(0, 4);
}

function getActiveProjects(projects: Project[]) {
  return sortByUpdated(projects)
    .filter((project) => !["completed", "cancelled"].includes(project.status))
    .slice(0, 5);
}

function getRecentArtifacts(activity: ActivityEvent[], issues: Issue[]) {
  const issueMap = new Map(issues.map((issue) => [issue.id, issue]));
  const artifactActions = new Set(["issue.document_created", "issue.document_updated"]);

  return activity
    .filter((event) => artifactActions.has(event.action))
    .slice(0, 5)
    .map<RecentArtifactItem>((event) => {
      const issue = issueMap.get(event.entityId);
      const details = event.details ?? {};
      const artifactTitle =
        typeof details.title === "string" && details.title.trim().length > 0
          ? details.title.trim()
          : issue?.title ?? "Artifact";
      const artifactKey =
        typeof details.key === "string" && details.key.trim().length > 0
          ? details.key.trim()
          : "document";

      return {
        id: event.id,
        title: artifactTitle,
        subtitle: issue
          ? `${issue.identifier ?? issue.id.slice(0, 8)} • ${artifactKey}`
          : artifactKey,
        href: issue ? issueUrl(issue) : "/projects",
        updatedAt: event.createdAt,
      };
    });
}

export function Home() {
  const { selectedCompanyId } = useCompany();
  const { setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs([{ label: "Home" }]);
  }, [setBreadcrumbs]);

  const dashboardQuery = useQuery({
    queryKey: queryKeys.dashboard(selectedCompanyId!),
    queryFn: () => dashboardApi.summary(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects.list(selectedCompanyId!),
    queryFn: () => projectsApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const issuesQuery = useQuery({
    queryKey: queryKeys.issues.list(selectedCompanyId!),
    queryFn: () => issuesApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const activityQuery = useQuery({
    queryKey: queryKeys.activity(selectedCompanyId!),
    queryFn: () => activityApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const activeProjects = useMemo(
    () => getActiveProjects(projectsQuery.data ?? []),
    [projectsQuery.data],
  );
  const tasksNeedingAttention = useMemo(
    () => getTasksNeedingAttention(issuesQuery.data ?? []),
    [issuesQuery.data],
  );
  const recentArtifacts = useMemo(
    () => getRecentArtifacts(activityQuery.data ?? [], issuesQuery.data ?? []),
    [activityQuery.data, issuesQuery.data],
  );
  const memoryQueryTerm = useMemo(
    () => activeProjects[0]?.name ?? tasksNeedingAttention[0]?.title ?? "",
    [activeProjects, tasksNeedingAttention],
  );
  const memoryQuery = useQuery({
    queryKey: ["brain", selectedCompanyId, memoryQueryTerm, activeProjects[0]?.id ?? "__none__"],
    queryFn: () =>
      brainApi.retrieve({
        companyId: selectedCompanyId!,
        q: memoryQueryTerm,
        projectId: activeProjects[0]?.id,
        limit: 5,
      }),
    enabled: !!selectedCompanyId && memoryQueryTerm.trim().length > 0,
  });

  if (!selectedCompanyId) {
    return <EmptyState icon={HomeIcon} message="Select a company to open Home." />;
  }

  if (projectsQuery.isLoading || issuesQuery.isLoading || activityQuery.isLoading) {
    return <PageSkeleton variant="dashboard" />;
  }

  const firstError =
    dashboardQuery.error
    ?? projectsQuery.error
    ?? issuesQuery.error
    ?? activityQuery.error
    ?? memoryQuery.error;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Home</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Mission control for the work already in motion
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Start with what needs attention, jump into the active project, and reopen the latest returned artifacts without hunting through old threads.
        </p>
      </section>

      {firstError && <p className="text-sm text-destructive">{firstError.message}</p>}

      <TodayPanel summary={dashboardQuery.data} tasksNeedingAttention={tasksNeedingAttention} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,1fr)]">
        <ActiveProjectList projects={activeProjects} />
        <div className="space-y-6">
          <RecentArtifactsPanel items={recentArtifacts} />
          <RelevantMemoryPanel memories={memoryQuery.data ?? []} />
        </div>
      </div>
    </div>
  );
}
