export const QUICK_ENTRY_STATES = ["idle", "hover", "focus", "sending"] as const;
export type QuickEntryState = (typeof QUICK_ENTRY_STATES)[number];

export interface QuickEntryVisualState {
  expanded: boolean;
  animatedEdge: boolean;
  minHeightRem: number;
  widthPercent: number;
  accent: string;
}

export interface QuickEntryTypingConfig {
  initialDelayMs: number;
  charIntervalMs: number;
}

export interface QuickEntryTypingFrame {
  text: string;
  isComplete: boolean;
  showCursor: boolean;
}

export const DEFAULT_QUICK_ENTRY_NOTICE = "Choose an agent or attach a file";
export const QUICK_ENTRY_TYPING_CONFIG: QuickEntryTypingConfig = {
  initialDelayMs: 240,
  charIntervalMs: 78,
};

export function buildQuickEntrySupportingNotice({
  attachmentCount,
  selectedAgentName,
  override,
}: {
  attachmentCount: number;
  selectedAgentName?: string | null;
  override?: string | null;
}) {
  if (override) return override;

  const fragments = [];
  if (selectedAgentName) {
    fragments.push(`Agent: ${selectedAgentName}`);
  } else {
    fragments.push(DEFAULT_QUICK_ENTRY_NOTICE);
  }
  if (attachmentCount > 0) {
    fragments.push(`${attachmentCount} attachment${attachmentCount === 1 ? "" : "s"}`);
  }
  fragments.push("Enter sends");

  return fragments.join("  ·  ");
}

const VISUAL_STATES: Record<QuickEntryState, QuickEntryVisualState> = {
  idle: {
    expanded: false,
    animatedEdge: false,
    minHeightRem: 3.5,
    widthPercent: 100,
    accent: "var(--today-shell-border)",
  },
  hover: {
    expanded: false,
    animatedEdge: false,
    minHeightRem: 3.5,
    widthPercent: 100,
    accent: "color-mix(in oklab, var(--copper-active) 30%, var(--today-shell-border))",
  },
  focus: {
    expanded: true,
    animatedEdge: false,
    minHeightRem: 5.6,
    widthPercent: 100,
    accent: "color-mix(in oklab, var(--copper-active) 55%, var(--today-shell-border))",
  },
  sending: {
    expanded: true,
    animatedEdge: true,
    minHeightRem: 5.6,
    widthPercent: 100,
    accent: "var(--copper-active)",
  },
};

export function resolveQuickEntryVisualState(state: QuickEntryState): QuickEntryVisualState {
  return VISUAL_STATES[state];
}

export function resolveQuickEntryTypingFrame(
  prompt: string,
  elapsedMs: number,
  config: QuickEntryTypingConfig = QUICK_ENTRY_TYPING_CONFIG,
): QuickEntryTypingFrame {
  if (prompt.length === 0) {
    return {
      text: "",
      isComplete: true,
      showCursor: true,
    };
  }

  const safeElapsedMs = Math.max(0, elapsedMs);
  if (safeElapsedMs < config.initialDelayMs) {
    return {
      text: "",
      isComplete: false,
      showCursor: true,
    };
  }

  const visibleCharacters = Math.min(
    prompt.length,
    Math.floor((safeElapsedMs - config.initialDelayMs) / config.charIntervalMs) + 1,
  );

  return {
    text: prompt.slice(0, visibleCharacters),
    isComplete: visibleCharacters >= prompt.length,
    showCursor: true,
  };
}
