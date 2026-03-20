import type { ModuleKind } from "./copper-command-deck";

export const TODAY_MODULE_SECTIONS = {
  "hero-composer": "hero",
  "today-header": "hero",
  "quick-entry": "hero",
  "daily-note": "hero",
  "today-focus": "card",
  "top-priorities": "card",
  "today-tasks": "card",
  "active-agents": "card",
  "running-now": "card",
  "due-routines": "card",
  "agent-inbox": "card",
  "recent-updates": "card",
  "recent-chats": "card",
  "agent-presence": "micro",
  "context-strip": "micro",
} as const satisfies Record<string, ModuleKind>;

export const MICRO_ONLY_SECTIONS = ["agent-presence", "context-strip"] as const;

const LIVE_CAPABLE_SECTIONS = new Set(["running-now", "today-tasks"]);

export function getTodayModuleKind(section: string): ModuleKind {
  return TODAY_MODULE_SECTIONS[section as keyof typeof TODAY_MODULE_SECTIONS] ?? "card";
}

export function isLiveCapableModule(section: string) {
  return LIVE_CAPABLE_SECTIONS.has(section);
}
