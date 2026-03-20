import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@/lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Inbox as InboxIcon } from "lucide-react";
import type { HeartbeatRun, Issue, JoinRequest } from "@paperclipai/shared";
import { approvalsApi } from "../api/approvals";
import { accessApi } from "../api/access";
import { ApiError } from "../api/client";
import { dashboardApi } from "../api/dashboard";
import { issuesApi } from "../api/issues";
import { agentsApi } from "../api/agents";
import { heartbeatsApi } from "../api/heartbeats";
import { useWorkspace } from "../context/WorkspaceContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { queryKeys } from "../lib/queryKeys";
import {
  ACTIONABLE_APPROVAL_STATUSES,
  buildInboxSidebarTree,
  buildMixedInboxModel,
  getRecentTouchedIssues,
  type InboxSourceId,
  type MixedInboxItem,
} from "../lib/inbox";
import { useDismissedInboxItems } from "../hooks/useInboxBadge";
import { EmptyState } from "../components/EmptyState";
import { InboxFeed } from "../components/inbox/InboxFeed";
import { InboxPreviewPane } from "../components/inbox/InboxPreviewPane";
import { InboxSidebar } from "../components/inbox/InboxSidebar";
import { Button } from "@/components/ui/button";

export function Inbox() {
  const { selectedWorkspaceId } = useWorkspace();
  const { setBreadcrumbs } = useBreadcrumbs();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);
  const { dismissed, dismiss } = useDismissedInboxItems();
  const [selectedSourceId, setSelectedSourceId] =
    useState<InboxSourceId>("general");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  useEffect(() => {
    setBreadcrumbs([{ label: "Inbox" }]);
  }, [setBreadcrumbs]);

  const { data: agents } = useQuery({
    queryKey: queryKeys.agents.list(selectedWorkspaceId!),
    queryFn: () => agentsApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const {
    data: approvals,
    isLoading: isApprovalsLoading,
    error: approvalsError,
  } = useQuery({
    queryKey: queryKeys.approvals.list(selectedWorkspaceId!),
    queryFn: () => approvalsApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const { data: joinRequests = [], isLoading: isJoinRequestsLoading } = useQuery({
    queryKey: queryKeys.access.joinRequests(selectedWorkspaceId!),
    queryFn: async () => {
      try {
        return await accessApi.listJoinRequests(
          selectedWorkspaceId!,
          "pending_approval",
        );
      } catch (error) {
        if (error instanceof ApiError && (error.status === 403 || error.status === 401)) {
          return [];
        }
        throw error;
      }
    },
    enabled: !!selectedWorkspaceId,
    retry: false,
  });

  const { data: dashboard, isLoading: isDashboardLoading } = useQuery({
    queryKey: queryKeys.dashboard(selectedWorkspaceId!),
    queryFn: () => dashboardApi.summary(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const { data: issues = [], isLoading: isIssuesLoading } = useQuery({
    queryKey: queryKeys.issues.list(selectedWorkspaceId!),
    queryFn: () => issuesApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const { data: touchedIssuesRaw = [], isLoading: isTouchedIssuesLoading } = useQuery({
    queryKey: queryKeys.issues.listTouchedByMe(selectedWorkspaceId!),
    queryFn: () =>
      issuesApi.list(selectedWorkspaceId!, {
        touchedByUserId: "me",
        status: "backlog,todo,in_progress,in_review,blocked,done",
      }),
    enabled: !!selectedWorkspaceId,
  });

  const { data: heartbeatRuns = [], isLoading: isRunsLoading } = useQuery({
    queryKey: queryKeys.heartbeats(selectedWorkspaceId!),
    queryFn: () => heartbeatsApi.list(selectedWorkspaceId!),
    enabled: !!selectedWorkspaceId,
  });

  const actionableApprovals = useMemo(
    () =>
      (approvals ?? [])
        .filter((approval) => ACTIONABLE_APPROVAL_STATUSES.has(approval.status))
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime(),
        ),
    [approvals],
  );

  const touchedIssues = useMemo(
    () => getRecentTouchedIssues(touchedIssuesRaw),
    [touchedIssuesRaw],
  );

  const inboxModel = useMemo(
    () =>
      buildMixedInboxModel({
        approvals: actionableApprovals,
        joinRequests,
        dashboard,
        heartbeatRuns,
        issues,
        activityIssues: touchedIssues,
        dismissed,
      }),
    [
      actionableApprovals,
      joinRequests,
      dashboard,
      heartbeatRuns,
      issues,
      touchedIssues,
      dismissed,
    ],
  );
  const sidebarTree = useMemo(
    () => buildInboxSidebarTree(inboxModel.sources, inboxModel.items, 4),
    [inboxModel.items, inboxModel.sources],
  );

  const agentById = useMemo(() => {
    const map = new Map<string, string>();
    for (const agent of agents ?? []) {
      map.set(agent.id, agent.name);
    }
    return map;
  }, [agents]);

  const issueById = useMemo(() => {
    const map = new Map<string, Issue>();
    for (const issue of issues) {
      map.set(issue.id, issue);
    }
    return map;
  }, [issues]);

  useEffect(() => {
    if (!inboxModel.sources.some((source) => source.id === selectedSourceId)) {
      setSelectedSourceId("general");
    }
  }, [inboxModel.sources, selectedSourceId]);

  const visibleItems = useMemo(
    () =>
      inboxModel.items.filter((item) => item.sourceId === selectedSourceId),
    [inboxModel.items, selectedSourceId],
  );

  const selectedItem = useMemo(
    () => visibleItems.find((item) => item.id === selectedItemId) ?? null,
    [visibleItems, selectedItemId],
  );

  useEffect(() => {
    if (selectedItemId && !selectedItem) {
      setSelectedItemId(null);
    }
  }, [selectedItem, selectedItemId]);

  const [fadingOutIssues, setFadingOutIssues] = useState<Set<string>>(new Set());

  const invalidateInboxIssueQueries = () => {
    if (!selectedWorkspaceId) return;
    queryClient.invalidateQueries({
      queryKey: queryKeys.issues.listTouchedByMe(selectedWorkspaceId),
    });
    queryClient.invalidateQueries({
      queryKey: queryKeys.issues.listUnreadTouchedByMe(selectedWorkspaceId),
    });
    queryClient.invalidateQueries({
      queryKey: queryKeys.sidebarBadges(selectedWorkspaceId),
    });
  };

  const markReadMutation = useMutation({
    mutationFn: (id: string) => issuesApi.markRead(id),
    onMutate: (id) => setFadingOutIssues((previous) => new Set(previous).add(id)),
    onSuccess: () => invalidateInboxIssueQueries(),
    onSettled: (_data, _error, id) => {
      setTimeout(() => {
        setFadingOutIssues((previous) => {
          const next = new Set(previous);
          next.delete(id);
          return next;
        });
      }, 300);
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async (issueIds: string[]) => {
      await Promise.all(issueIds.map((id) => issuesApi.markRead(id)));
    },
    onMutate: (issueIds) => {
      setFadingOutIssues((previous) => {
        const next = new Set(previous);
        for (const id of issueIds) next.add(id);
        return next;
      });
    },
    onSuccess: () => invalidateInboxIssueQueries(),
    onSettled: (_data, _error, issueIds) => {
      setTimeout(() => {
        setFadingOutIssues((previous) => {
          const next = new Set(previous);
          for (const id of issueIds) next.delete(id);
          return next;
        });
      }, 300);
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approvalsApi.approve(id),
    onSuccess: (_approval, id) => {
      setActionError(null);
      setSelectedItemId(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.approvals.list(selectedWorkspaceId!),
      });
      navigate(`/approvals/${id}?resolved=approved`);
    },
    onError: (error) => {
      setActionError(error instanceof Error ? error.message : "Failed to approve");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => approvalsApi.reject(id),
    onSuccess: () => {
      setActionError(null);
      setSelectedItemId(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.approvals.list(selectedWorkspaceId!),
      });
    },
    onError: (error) => {
      setActionError(error instanceof Error ? error.message : "Failed to reject");
    },
  });

  const approveJoinMutation = useMutation({
    mutationFn: (joinRequest: JoinRequest) =>
      accessApi.approveJoinRequest(selectedWorkspaceId!, joinRequest.id),
    onSuccess: () => {
      setActionError(null);
      setSelectedItemId(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.access.joinRequests(selectedWorkspaceId!),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.sidebarBadges(selectedWorkspaceId!),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.agents.list(selectedWorkspaceId!),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.companies.all });
    },
    onError: (error) => {
      setActionError(
        error instanceof Error ? error.message : "Failed to approve join request",
      );
    },
  });

  const rejectJoinMutation = useMutation({
    mutationFn: (joinRequest: JoinRequest) =>
      accessApi.rejectJoinRequest(selectedWorkspaceId!, joinRequest.id),
    onSuccess: () => {
      setActionError(null);
      setSelectedItemId(null);
      queryClient.invalidateQueries({
        queryKey: queryKeys.access.joinRequests(selectedWorkspaceId!),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.sidebarBadges(selectedWorkspaceId!),
      });
    },
    onError: (error) => {
      setActionError(
        error instanceof Error ? error.message : "Failed to reject join request",
      );
    },
  });

  const retryRun = useMutation({
    mutationFn: async ({
      runId,
      agentId,
    }: {
      runId: string;
      agentId: string;
    }) => {
      const run = heartbeatRuns.find((entry) => entry.id === runId);
      const payload: Record<string, unknown> = {};
      if (run?.contextSnapshot && typeof run.contextSnapshot === "object") {
        const context = run.contextSnapshot as Record<string, unknown>;
        if (typeof context.issueId === "string" && context.issueId) payload.issueId = context.issueId;
        if (typeof context.taskId === "string" && context.taskId) payload.taskId = context.taskId;
        if (typeof context.taskKey === "string" && context.taskKey) payload.taskKey = context.taskKey;
      }
      const result = await agentsApi.wakeup(agentId, {
        source: "on_demand",
        triggerDetail: "manual",
        reason: "retry_failed_run",
        payload,
      });
      if (!("id" in result)) {
        throw new Error("Retry was skipped because the agent is not currently invokable.");
      }
      return { newRun: result, agentId };
    },
    onSuccess: ({ newRun, agentId }) => {
      if (selectedWorkspaceId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.heartbeats(selectedWorkspaceId),
        });
      }
      navigate(`/agents/${agentId}/runs/${newRun.id}`);
    },
  });

  function handleApprove(id: string) {
    const joinRequest = joinRequests.find((entry) => entry.id === id);
    if (joinRequest) {
      approveJoinMutation.mutate(joinRequest);
      return;
    }
    approveMutation.mutate(id);
  }

  function handleReject(id: string) {
    const joinRequest = joinRequests.find((entry) => entry.id === id);
    if (joinRequest) {
      rejectJoinMutation.mutate(joinRequest);
      return;
    }
    rejectMutation.mutate(id);
  }

  function handleRetry(runId: string, agentId: string) {
    retryRun.mutate({ runId, agentId });
  }

  function handleDismiss(key: string) {
    dismiss(key);
    if (
      selectedItem &&
      ((selectedItem.alertKey && selectedItem.alertKey === key) ||
        (selectedItem.runId && `run:${selectedItem.runId}` === key))
    ) {
      setSelectedItemId(null);
    }
  }

  function handleOpenRun(agentId: string, runId: string) {
    navigate(`/agents/${agentId}/runs/${runId}`);
  }

  function handleSelectItem(item: MixedInboxItem) {
    setSelectedItemId(item.id);
    if (
      item.kind === "activity" &&
      item.issueId &&
      item.isUnread &&
      !fadingOutIssues.has(item.issueId)
    ) {
      markReadMutation.mutate(item.issueId);
    }
  }

  if (!selectedWorkspaceId) {
    return (
      <EmptyState icon={InboxIcon} message="Select a workspace to view inbox." />
    );
  }

  const isLoading =
    isJoinRequestsLoading ||
    isApprovalsLoading ||
    isDashboardLoading ||
    isIssuesLoading ||
    isTouchedIssuesLoading ||
    isRunsLoading;

  const visibleUnreadIssueIds = visibleItems
    .filter(
      (item) =>
        item.kind === "activity" &&
        item.issueId &&
        item.isUnread &&
        !fadingOutIssues.has(item.issueId),
    )
    .map((item) => item.issueId!);

  const selectedSource =
    inboxModel.sources.find((source) => source.id === selectedSourceId) ??
    inboxModel.sources[0] ??
    null;
  const emptyMessage =
    selectedSourceId === "general"
      ? "You're all caught up"
      : "No signals for this project";

  return (
    <div className="flex h-full min-h-0 flex-col">
      {(approvalsError || actionError) && (
        <div className="px-4 pt-3 md:px-6">
          {approvalsError ? (
            <p className="text-sm text-destructive">
              {(approvalsError as Error).message}
            </p>
          ) : null}
          {actionError ? (
            <p className="text-sm text-destructive">{actionError}</p>
          ) : null}
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <InboxSidebar
          sidebar={sidebarTree}
          selectedSourceId={selectedSourceId}
          selectedItemId={selectedItemId}
          onSelectSource={(sourceId) => {
            setSelectedSourceId(sourceId);
            setSelectedItemId(null);
          }}
          onSelectItem={(item) => {
            setSelectedSourceId(item.sourceId);
            handleSelectItem(item);
          }}
        />

        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div
            className="flex items-center justify-between gap-3 border-b px-4 py-4 md:px-5"
            style={{
              borderColor:
                "color-mix(in oklab, var(--copper-border-idle) 44%, transparent)",
            }}
          >
            <div>
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  color:
                    "color-mix(in oklab, var(--copper-text) 34%, transparent)",
                }}
              >
                Selected inbox
              </p>
              <h1 className="mt-1 text-[15px] font-semibold text-[var(--copper-text)]">
                {selectedSource?.label ?? "General"}
              </h1>
            </div>

            {visibleUnreadIssueIds.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="rounded-full px-3 text-[12px]"
                onClick={() => markAllReadMutation.mutate(visibleUnreadIssueIds)}
                disabled={markAllReadMutation.isPending}
              >
                {markAllReadMutation.isPending ? "Marking..." : "Mark all read"}
              </Button>
            ) : null}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <InboxFeed
              items={visibleItems}
              isLoading={isLoading}
              selectedItemId={selectedItemId}
              emptyMessage={emptyMessage}
              onSelectItem={handleSelectItem}
              onApprove={handleApprove}
              onReject={handleReject}
              onRetry={handleRetry}
              onDismiss={handleDismiss}
              onOpenRun={handleOpenRun}
            />
          </div>
        </section>

        {selectedItem ? (
          <InboxPreviewPane
            item={selectedItem}
            agentById={agentById}
            issueById={issueById}
            onApprove={handleApprove}
            onReject={handleReject}
            onRetry={handleRetry}
            onDismiss={handleDismiss}
          />
        ) : null}
      </div>
    </div>
  );
}
