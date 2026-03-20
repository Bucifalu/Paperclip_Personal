/**
 * Copper Command Deck — single source of truth for the Today visual language.
 *
 * Layout ratios, module grammar, accent states, and palette values used by
 * the Today shell, module frames, and motion primitives.
 */

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

export const DESKTOP_LAYOUT = {
  columns: 2,
  primaryPercent: 68,
  secondaryPercent: 32,
} as const;

export const MOBILE_LAYOUT = {
  columns: 1,
  stackOrder: [
    "hero-composer",
    "running-now",
    "today-focus",
    "routines",
    "pending-decisions",
    "agent-presence",
    "memory-cues",
    "context-strip",
  ],
} as const;

// ---------------------------------------------------------------------------
// Module grammar — exactly three classes
// ---------------------------------------------------------------------------

export const MODULE_KINDS = ["hero", "card", "micro"] as const;
export type ModuleKind = (typeof MODULE_KINDS)[number];

const SECTION_MODULE_MAP: Record<string, ModuleKind> = {
  "hero-composer": "hero",
  "daily-note": "hero",
  "today-focus": "card",
  "running-now": "card",
  "recent-work-stream": "card",
  "pending-decisions": "card",
  "memory-cues": "card",
  routines: "card",
  "due-routines": "card",
  "agent-inbox": "card",
  "recent-chats": "card",
  "agent-presence": "micro",
  "context-strip": "micro",
};

/** Resolve the module class for a given Today section key. */
export function moduleKinds(section: string): ModuleKind {
  return SECTION_MODULE_MAP[section] ?? "card";
}

// ---------------------------------------------------------------------------
// Accent states
// ---------------------------------------------------------------------------

export const ACCENT_STATES = ["idle", "hover", "focus", "live"] as const;
export type AccentState = (typeof ACCENT_STATES)[number];

export interface AccentTreatment {
  borderColor: string;
  intensity: number;
}

const ACCENT_TREATMENTS: Record<AccentState, AccentTreatment> = {
  idle: { borderColor: "var(--copper-border-idle)", intensity: 0 },
  hover: { borderColor: "var(--copper-border-hover)", intensity: 1 },
  focus: { borderColor: "var(--copper-border-focus)", intensity: 2 },
  live: { borderColor: "var(--copper-border-live)", intensity: 3 },
};

/** Return border treatment for the given accent state. */
export function accentStates(state: AccentState): AccentTreatment {
  return ACCENT_TREATMENTS[state];
}

// ---------------------------------------------------------------------------
// Palette (starting-point values from the design doc)
// ---------------------------------------------------------------------------

export const COPPER_PALETTE = {
  background: "#17181B",
  panelBase: "#232428",
  raisedSurface: "#2B2D31",
  smokedCopper: "#A8633A",
  activeCopper: "#C57A4A",
  champagne: "#E2C3A6",
  primaryText: "#F5EFE7",
} as const;
