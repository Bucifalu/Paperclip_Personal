/**
 * Today canvas — section placement for the Stitch-inspired Today surface.
 *
 * Desktop: compact main canvas + narrow support rail.
 * Mobile: single priority-first column.
 */

export const DESKTOP_PRIMARY_MODULES = [
  "today-header",
  "quick-entry",
  "active-agents",
  "daily-note",
  "top-priorities",
] as const;

export const DESKTOP_SECONDARY_MODULES = [
  "recent-updates",
  "recent-chats",
  "due-routines",
] as const;

export const MOBILE_MODULE_ORDER = [
  ...DESKTOP_PRIMARY_MODULES,
  ...DESKTOP_SECONDARY_MODULES,
] as const;

type Placement = "primary" | "secondary";

const PLACEMENT_MAP = new Map<string, Placement>();
for (const mod of DESKTOP_PRIMARY_MODULES) PLACEMENT_MAP.set(mod, "primary");
for (const mod of DESKTOP_SECONDARY_MODULES) PLACEMENT_MAP.set(mod, "secondary");

/** Return whether a section belongs to the primary or secondary lane. */
export function getModulePlacement(moduleKey: string): Placement {
  return PLACEMENT_MAP.get(moduleKey) ?? "primary";
}
