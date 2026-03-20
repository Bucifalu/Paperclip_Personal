import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useLocation, useSearchParams } from "@/lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleDot } from "lucide-react";
import { agentsApi } from "../api/agents";
import { heartbeatsApi } from "../api/heartbeats";
import { tasksApi } from "../api/tasks";
import { useWorkspace } from "../context/WorkspaceContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { EmptyState } from "../components/EmptyState";
import { TasksTopBar } from "../components/TasksTopBar";
import { TasksTable } from "../components/TasksTable";
import { queryKeys } from "../lib/queryKeys";
import { createIssueDetailLocationState } from "../lib/issueDetailBreadcrumb";
import {
  IssueViewState,
  applyFilters,
  sortIssues,
  getViewState,
  saveViewState,
} from "../components/IssuesList";
import { issuesApi } from "../api/issues";

export function Tasks() {
  const { selectedWorkspaceId } = useWorkspace();
  const { setBreadcrumbs } = useBreadcrumbs();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const initialSearch = searchParams.get("q") ?? "";

  // ── URL sync for search ──────────────────────────────────────────────────
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const handleSearchChange = useCallback((search: string) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const trimmedSearch = search.trim();
      const currentSearch =
        new URLSearchParams(window.location.search).get("q") ?? "";
      if (currentSearch === trimmedSearch) return;
      const url = new URL(window.location.href);
      if (trimmedSearch) {
        url.searchParams.set("q", trimmedSearch);
      } else {
        url.searchParams.delete("q");
      }
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    }, 300);
  }, []);

  useEffect(() => {
    return () => clearTimeout(debounceRef.current);
  }, []);

  // ── Breadcrumbs ──────────────────────────────────────────────────────────
  useEffect(() => {
    setBreadcrumbs([{ label: "Tasks" }]);
  }, [setBreadcrumbs]);

  // ── View state ───────────────────────────────────────────────────────────
  const viewStateKey = selectedWorkspaceId
    ? `paperclip:tasks-view:${selectedWorkspaceId}`
    : "paperclip:tasks-view";

  const [viewState, setViewState] = useState<IssueViewState>(() => {
    const initial = getViewState(viewStateKey);
    // honour ?assignee= query param on mount
    const assigneeParam = searchParams.get("assignee");
    if (assigneeParam) {
      return { ...initial, assignees: [assigneeParam] };
    }
    return initial;
  });

  const prevKeyRef = useRef(viewStateKey);
  useEffect(() => {
    if (prevKeyRef.current !== viewStateKey) {
      prevKeyRef.current = viewStateKey;
      setViewState(getViewState(viewStateKey));
    }
  }, [viewStateKey]);

  const updateView = useCallback(
    (patch: Partial<IssueViewState>) => {
      setViewState((prev) => {
        const next = { ...prev, ...patch };
        saveViewState(viewStateKey, next);
        return next;
      });
    },
    [viewStateKey],
  );

  // ── Search ───────────────────────────────────────────────────────────────
  const [issueSearch, setIssueSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(issueSearch);

  useEffect(() => {
    setIssueSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(issueSearch), 300);
    return () => window.clearTimeout(id);
  }, [issueSearch]);

  const normalizedSearch = debouncedSearch.trim();

  // ── Data fetching ────────────────────────────────────────────────────────
  const { data: agents } = useQuery({
    queryKey: queryKeys.agents.list(selectedWorkspaceId!),
    queryFn: () => agentsApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const { data: liveRuns } = useQuery({
    queryKey: queryKeys.liveRuns(selectedWorkspaceId!),
    queryFn: () => heartbeatsApi.liveRunsForCompany(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
    refetchInterval: 5000,
  });

  const liveTaskIds = useMemo(() => {
    const ids = new Set<string>();
    for (const run of liveRuns ?? []) {
      if (run.issueId) ids.add(run.issueId);
    }
    return ids;
  }, [liveRuns]);

  const taskLinkState = useMemo(
    () =>
      createIssueDetailLocationState(
        "Tasks",
        `${location.pathname}${location.search}${location.hash}`,
      ),
    [location.pathname, location.search, location.hash],
  );

  const {
    data: tasks,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.tasks.list(selectedWorkspaceId!),
    queryFn: () => tasksApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  // Search-backed results when a query is active
  const { data: searchedIssues = [] } = useQuery({
    queryKey: queryKeys.issues.search(
      selectedWorkspaceId!,
      normalizedSearch,
      undefined,
    ),
    queryFn: () =>
      issuesApi.list(selectedWorkspaceId!, { q: normalizedSearch }),
    enabled: !!selectedWorkspaceId && normalizedSearch.length > 0,
  });

  const filteredTasks = useMemo(() => {
    const source =
      normalizedSearch.length > 0 ? searchedIssues : (tasks ?? []);
    return sortIssues(applyFilters(source, viewState), viewState);
  }, [tasks, searchedIssues, viewState, normalizedSearch]);

  // ── Mutations ────────────────────────────────────────────────────────────
  const updateTask = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tasks.list(selectedWorkspaceId!),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.issues.list(selectedWorkspaceId!),
      });
    },
  });

  // ── Guard ────────────────────────────────────────────────────────────────
  if (!selectedWorkspaceId) {
    return (
      <EmptyState icon={CircleDot} message="Select a workspace to view tasks." />
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex h-full min-h-0 flex-col">
      <TasksTopBar
        viewState={viewState}
        onViewStateChange={updateView}
        search={issueSearch}
        onSearchChange={(s) => {
          setIssueSearch(s);
          handleSearchChange(s);
        }}
        agents={agents}
      />
      <div className="min-h-0 flex-1">
        <TasksTable
          issues={filteredTasks}
          isLoading={isLoading}
          error={error as Error | null}
          agents={agents}
          liveIssueIds={liveTaskIds}
          viewState={viewState}
          onViewStateChange={updateView}
          onUpdateIssue={(id, data) => updateTask.mutate({ id, data })}
          issueLinkState={taskLinkState}
          detailBasePath="/tasks"
        />
      </div>
    </div>
  );
}
