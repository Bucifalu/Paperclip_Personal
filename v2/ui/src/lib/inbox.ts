import type {
  Approval,
  DashboardSummary,
  HeartbeatRun,
  Issue,
  JoinRequest,
} from "@paperclipai/shared";

export const RECENT_ISSUES_LIMIT = 100;
export const FAILED_RUN_STATUSES = new Set(["failed", "timed_out"]);
export const ACTIONABLE_APPROVAL_STATUSES = new Set(["pending", "revision_requested"]);
export const DISMISSED_KEY = "paperclip:inbox:dismissed";
export const INBOX_LAST_TAB_KEY = "paperclip:inbox:last-tab";
export type InboxTab = "recent" | "unread" | "all";
export type InboxItemKind =
  | "alert"
  | "failed_run"
  | "approval"
  | "join_request"
  | "activity";
export type InboxSourceId = "general" | `project:${string}`;

export interface MixedInboxItem {
  id: string;
  kind: InboxItemKind;
  title: string;
  body?: string;
  agentId?: string;
  projectId?: string;
  projectName?: string | null;
  issueId?: string;
  approvalId?: string;
  runId?: string;
  joinRequestId?: string;
  alertKey?: string;
  timestamp: string;
  sourceId: InboxSourceId;
  isUnread?: boolean;
}

export interface InboxSource {
  id: InboxSourceId;
  label: string;
  count: number;
  projectId?: string;
}

export interface InboxSidebarGroup {
  source: InboxSource;
  items: MixedInboxItem[];
  hiddenCount: number;
}

export interface InboxBadgeData {
  inbox: number;
  approvals: number;
  failedRuns: number;
  joinRequests: number;
  unreadTouchedIssues: number;
  alerts: number;
}

function readIssueIdFromRun(run: HeartbeatRun): string | null {
  const context = run.contextSnapshot;
  if (!context || typeof context !== "object") return null;
  const issueId = (context as Record<string, unknown>).issueId;
  if (typeof issueId === "string" && issueId.length > 0) return issueId;
  const taskId = (context as Record<string, unknown>).taskId;
  if (typeof taskId === "string" && taskId.length > 0) return taskId;
  return null;
}

function readApprovalIssueId(payload: Record<string, unknown>): string | null {
  const issueId = payload.issueId;
  if (typeof issueId === "string" && issueId.length > 0) return issueId;
  const issueIds = payload.issueIds;
  if (Array.isArray(issueIds)) {
    const first = issueIds.find(
      (value): value is string => typeof value === "string" && value.length > 0,
    );
    return first ?? null;
  }
  return null;
}

function runFailureMessage(run: HeartbeatRun): string {
  const firstNonEmpty = (value: string | null | undefined) =>
    value?.split("\n").map((line) => line.trim()).find(Boolean) ?? null;
  return (
    firstNonEmpty(run.error) ??
    firstNonEmpty(run.stderrExcerpt) ??
    "Run exited with an error."
  );
}

export function getInboxSourceId(projectId: string | null | undefined): InboxSourceId {
  return projectId ? `project:${projectId}` : "general";
}

export function sortInboxItemsNewestFirst(
  a: Pick<MixedInboxItem, "timestamp" | "id">,
  b: Pick<MixedInboxItem, "timestamp" | "id">,
): number {
  const timestampDiff = normalizeTimestamp(b.timestamp) - normalizeTimestamp(a.timestamp);
  if (timestampDiff !== 0) return timestampDiff;
  return a.id.localeCompare(b.id);
}

export function buildMixedInboxModel({
  approvals,
  joinRequests,
  dashboard,
  heartbeatRuns,
  issues,
  activityIssues = [],
  dismissed,
  now = new Date(),
}: {
  approvals: Approval[];
  joinRequests: JoinRequest[];
  dashboard: DashboardSummary | undefined;
  heartbeatRuns: HeartbeatRun[];
  issues: Issue[];
  activityIssues?: Issue[];
  dismissed: Set<string>;
  now?: string | Date;
}): { items: MixedInboxItem[]; sources: InboxSource[] } {
  const issueById = new Map<string, Issue>();
  for (const issue of issues) issueById.set(issue.id, issue);

  const failedRuns = getLatestFailedRunsByAgent(heartbeatRuns).filter(
    (run) => !dismissed.has(`run:${run.id}`),
  );
  const showAggregateAgentError =
    (dashboard?.agents.error ?? 0) > 0 &&
    failedRuns.length === 0 &&
    !dismissed.has("alert:agent-errors");
  const showBudgetAlert =
    (dashboard?.costs.monthBudgetCents ?? 0) > 0 &&
    (dashboard?.costs.monthUtilizationPercent ?? 0) >= 80 &&
    !dismissed.has("alert:budget");
  const items: MixedInboxItem[] = [];
  const nowIso =
    typeof now === "string" ? new Date(now).toISOString() : now.toISOString();

  if (showAggregateAgentError) {
    items.push({
      id: "alert:agent-errors",
      kind: "alert",
      title: `${dashboard!.agents.error} ${dashboard!.agents.error === 1 ? "agent has" : "agents have"} errors`,
      body: "Review agent health and retry or fix the failing runs.",
      timestamp: nowIso,
      alertKey: "alert:agent-errors",
      sourceId: "general",
      isUnread: true,
    });
  }

  if (showBudgetAlert) {
    items.push({
      id: "alert:budget",
      kind: "alert",
      title: `Budget at ${dashboard!.costs.monthUtilizationPercent}% utilization this month`,
      body: "Your workspace is approaching its monthly budget limit.",
      timestamp: nowIso,
      alertKey: "alert:budget",
      sourceId: "general",
      isUnread: true,
    });
  }

  for (const approval of approvals) {
    const payload = approval.payload as Record<string, unknown>;
    const issueId = readApprovalIssueId(payload);
    const issue = issueId ? (issueById.get(issueId) ?? null) : null;
    const projectId = issue?.projectId ?? null;
    items.push({
      id: `approval:${approval.id}`,
      kind: "approval",
      title:
        typeof payload.title === "string"
          ? payload.title
          : `${approval.type} approval request`,
      body: approval.decisionNote ?? undefined,
      agentId: approval.requestedByAgentId ?? undefined,
      projectId: projectId ?? undefined,
      projectName: issue?.project?.name ?? null,
      issueId: issueId ?? undefined,
      approvalId: approval.id,
      timestamp: new Date(approval.createdAt).toISOString(),
      sourceId: getInboxSourceId(projectId),
      isUnread: true,
    });
  }

  for (const run of failedRuns) {
    const issueId = readIssueIdFromRun(run);
    const issue = issueId ? (issueById.get(issueId) ?? null) : null;
    const projectId = issue?.projectId ?? null;
    items.push({
      id: `run:${run.id}`,
      kind: "failed_run",
      title: issue ? issue.title : `Run ${run.id.slice(0, 8)} failed`,
      body: runFailureMessage(run),
      agentId: run.agentId,
      projectId: projectId ?? undefined,
      projectName: issue?.project?.name ?? null,
      issueId: issueId ?? undefined,
      runId: run.id,
      timestamp: new Date(run.createdAt).toISOString(),
      sourceId: getInboxSourceId(projectId),
    });
  }

  for (const joinRequest of joinRequests) {
    items.push({
      id: `join:${joinRequest.id}`,
      kind: "join_request",
      title:
        joinRequest.requestType === "human"
          ? "Human join request"
          : `Agent join request${joinRequest.agentName ? `: ${joinRequest.agentName}` : ""}`,
      body: joinRequest.requestEmailSnapshot
        ? `Email: ${joinRequest.requestEmailSnapshot}`
        : joinRequest.adapterType
          ? `Adapter: ${joinRequest.adapterType}`
          : undefined,
      timestamp: new Date(joinRequest.createdAt).toISOString(),
      joinRequestId: joinRequest.id,
      sourceId: "general",
      isUnread: true,
    });
  }

  for (const issue of activityIssues) {
    const activityTimestamp = issueLastActivityTimestamp(issue);
    if (!activityTimestamp) continue;
    items.push({
      id: `activity:${issue.id}`,
      kind: "activity",
      title: issue.title,
      body: issue.lastExternalCommentAt
        ? "Recent task activity needs your attention."
        : "Task status or details changed recently.",
      agentId: issue.assigneeAgentId ?? undefined,
      projectId: issue.projectId ?? undefined,
      projectName: issue.project?.name ?? null,
      issueId: issue.id,
      timestamp: new Date(activityTimestamp).toISOString(),
      sourceId: getInboxSourceId(issue.projectId),
      isUnread: issue.isUnreadForMe,
    });
  }

  items.sort(sortInboxItemsNewestFirst);

  const generalCount = items.filter((item) => item.sourceId === "general").length;
  const projectSourceMap = new Map<string, InboxSource>();
  for (const item of items) {
    if (!item.projectId) continue;
    const existing = projectSourceMap.get(item.projectId);
    if (existing) {
      existing.count += 1;
      continue;
    }
    projectSourceMap.set(item.projectId, {
      id: `project:${item.projectId}`,
      label: item.projectName?.trim() || `Project ${item.projectId.slice(0, 8)}`,
      count: 1,
      projectId: item.projectId,
    });
  }

  const sources: InboxSource[] = [
    { id: "general", label: "General", count: generalCount },
    ...Array.from(projectSourceMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label),
    ),
  ];

  return { items, sources };
}

export function buildInboxSidebarTree(
  sources: InboxSource[],
  items: MixedInboxItem[],
  maxItemsPerProject = 4,
): {
  general: InboxSidebarGroup | null;
  projects: InboxSidebarGroup[];
} {
  const itemsBySource = new Map<InboxSourceId, MixedInboxItem[]>();

  for (const item of items) {
    const existing = itemsBySource.get(item.sourceId) ?? [];
    existing.push(item);
    itemsBySource.set(item.sourceId, existing);
  }

  const buildGroup = (source: InboxSource): InboxSidebarGroup => {
    const sourceItems = [...(itemsBySource.get(source.id) ?? [])].sort(
      sortInboxItemsNewestFirst,
    );
    const visibleItems = sourceItems.slice(0, Math.max(0, maxItemsPerProject));
    return {
      source,
      items: visibleItems,
      hiddenCount: Math.max(0, sourceItems.length - visibleItems.length),
    };
  };

  const generalSource = sources.find((source) => source.id === "general") ?? null;
  const projectSources = sources.filter((source) => source.id !== "general");

  return {
    general: generalSource ? buildGroup(generalSource) : null,
    projects: projectSources.map(buildGroup),
  };
}

export function loadDismissedInboxItems(): Set<string> {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveDismissedInboxItems(ids: Set<string>) {
  try {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...ids]));
  } catch {
    // Ignore localStorage failures.
  }
}

export function loadLastInboxTab(): InboxTab {
  try {
    const raw = localStorage.getItem(INBOX_LAST_TAB_KEY);
    if (raw === "all" || raw === "unread" || raw === "recent") return raw;
    if (raw === "new") return "recent";
    return "recent";
  } catch {
    return "recent";
  }
}

export function saveLastInboxTab(tab: InboxTab) {
  try {
    localStorage.setItem(INBOX_LAST_TAB_KEY, tab);
  } catch {
    // Ignore localStorage failures.
  }
}

export function getLatestFailedRunsByAgent(runs: HeartbeatRun[]): HeartbeatRun[] {
  const sorted = [...runs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const latestByAgent = new Map<string, HeartbeatRun>();

  for (const run of sorted) {
    if (!latestByAgent.has(run.agentId)) {
      latestByAgent.set(run.agentId, run);
    }
  }

  return Array.from(latestByAgent.values()).filter((run) => FAILED_RUN_STATUSES.has(run.status));
}

export function normalizeTimestamp(value: string | Date | null | undefined): number {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function issueLastActivityTimestamp(issue: Issue): number {
  const lastExternalCommentAt = normalizeTimestamp(issue.lastExternalCommentAt);
  if (lastExternalCommentAt > 0) return lastExternalCommentAt;

  const updatedAt = normalizeTimestamp(issue.updatedAt);
  const myLastTouchAt = normalizeTimestamp(issue.myLastTouchAt);
  if (myLastTouchAt > 0 && updatedAt <= myLastTouchAt) return 0;

  return updatedAt;
}

export function sortIssuesByMostRecentActivity(a: Issue, b: Issue): number {
  const activityDiff = issueLastActivityTimestamp(b) - issueLastActivityTimestamp(a);
  if (activityDiff !== 0) return activityDiff;
  return normalizeTimestamp(b.updatedAt) - normalizeTimestamp(a.updatedAt);
}

export function getRecentTouchedIssues(issues: Issue[]): Issue[] {
  return [...issues].sort(sortIssuesByMostRecentActivity).slice(0, RECENT_ISSUES_LIMIT);
}

export function getUnreadTouchedIssues(issues: Issue[]): Issue[] {
  return issues.filter((issue) => issue.isUnreadForMe);
}

export function computeInboxBadgeData({
  approvals,
  joinRequests,
  dashboard,
  heartbeatRuns,
  unreadIssues,
  dismissed,
}: {
  approvals: Approval[];
  joinRequests: JoinRequest[];
  dashboard: DashboardSummary | undefined;
  heartbeatRuns: HeartbeatRun[];
  unreadIssues: Issue[];
  dismissed: Set<string>;
}): InboxBadgeData {
  const actionableApprovals = approvals.filter((approval) =>
    ACTIONABLE_APPROVAL_STATUSES.has(approval.status),
  ).length;
  const failedRuns = getLatestFailedRunsByAgent(heartbeatRuns).filter(
    (run) => !dismissed.has(`run:${run.id}`),
  ).length;
  const unreadTouchedIssues = unreadIssues.length;
  const agentErrorCount = dashboard?.agents.error ?? 0;
  const monthBudgetCents = dashboard?.costs.monthBudgetCents ?? 0;
  const monthUtilizationPercent = dashboard?.costs.monthUtilizationPercent ?? 0;
  const showAggregateAgentError =
    agentErrorCount > 0 &&
    failedRuns === 0 &&
    !dismissed.has("alert:agent-errors");
  const showBudgetAlert =
    monthBudgetCents > 0 &&
    monthUtilizationPercent >= 80 &&
    !dismissed.has("alert:budget");
  const alerts = Number(showAggregateAgentError) + Number(showBudgetAlert);

  return {
    inbox: actionableApprovals + joinRequests.length + failedRuns + unreadTouchedIssues + alerts,
    approvals: actionableApprovals,
    failedRuns,
    joinRequests: joinRequests.length,
    unreadTouchedIssues,
    alerts,
  };
}
