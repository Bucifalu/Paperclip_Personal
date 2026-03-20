export const TODAY_SECTION_ORDER = [
  "daily-note",
  "focus",
  "today-tasks",
  "agent-inbox",
  "recent-chats",
  "due-routines",
] as const;

export type TodaySectionKey = (typeof TODAY_SECTION_ORDER)[number];

const EMPTY_STATES: Record<TodaySectionKey, string> = {
  "daily-note": "Start your day with a short note, priorities, and context for later.",
  focus: "No focus items yet. Add the few things that matter most today.",
  "today-tasks": "Nothing urgent is on deck right now.",
  "agent-inbox": "Your agent inbox is quiet.",
  "recent-chats": "No recent chats yet.",
  "due-routines": "No routines due today.",
};

type SortableFocusItem = {
  id: string;
  title: string;
  position: number;
  completedAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

function toDate(value: string | Date | null | undefined) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function getTodayEmptyState(section: TodaySectionKey) {
  return EMPTY_STATES[section];
}

export function sortFocusItems<T extends SortableFocusItem>(items: T[]) {
  return [...items].sort((left, right) => {
    if (left.position !== right.position) return left.position - right.position;
    const completionDelta = Number(Boolean(left.completedAt)) - Number(Boolean(right.completedAt));
    if (completionDelta !== 0) return completionDelta;
    return (toDate(right.updatedAt)?.getTime() ?? 0) - (toDate(left.updatedAt)?.getTime() ?? 0);
  });
}
