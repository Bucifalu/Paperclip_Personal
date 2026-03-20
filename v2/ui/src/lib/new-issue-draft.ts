export interface CreateIssueDraftInput {
  title: string;
  description: string;
  status: string;
  priority: string;
  assigneeId: string;
  projectId: string;
  labelIds: string[];
  scheduledFor: string;
  dueAt: string;
}

function trimOrUndefined(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export function validateIssueSchedule(input: {
  scheduledFor: string;
  dueAt: string;
}): string | null {
  const scheduledFor = trimOrUndefined(input.scheduledFor);
  const dueAt = trimOrUndefined(input.dueAt);

  if (!scheduledFor || !dueAt) {
    return null;
  }

  if (new Date(dueAt).getTime() < new Date(scheduledFor).getTime()) {
    return "Due date cannot be earlier than the start date.";
  }

  return null;
}

export function buildCreateIssueInput(input: CreateIssueDraftInput) {
  const payload: Record<string, unknown> = {
    title: input.title.trim(),
    status: input.status,
    priority: trimOrUndefined(input.priority) ?? "medium",
  };

  const description = trimOrUndefined(input.description);
  const assigneeId = trimOrUndefined(input.assigneeId);
  const projectId = trimOrUndefined(input.projectId);
  const scheduledFor = trimOrUndefined(input.scheduledFor);
  const dueAt = trimOrUndefined(input.dueAt);

  if (description) payload.description = description;
  if (assigneeId) payload.assigneeAgentId = assigneeId;
  if (projectId) payload.projectId = projectId;
  if (input.labelIds.length > 0) payload.labelIds = [...new Set(input.labelIds)];
  if (scheduledFor) payload.scheduledFor = scheduledFor;
  if (dueAt) payload.dueAt = dueAt;

  return payload;
}
