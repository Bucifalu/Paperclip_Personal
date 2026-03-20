export const LEADER_INTERACTION_MODES = [
  "leader_chat",
  "direct_specialist_chat",
  "ui_action",
] as const;

export type LeaderInteractionMode = (typeof LEADER_INTERACTION_MODES)[number];
export const LEADER_EVENT_SOURCES = [
  "user_message",
  "artifact_ready",
  "task_blocked",
  "manual_refresh",
] as const;

export type LeaderEventSource = (typeof LEADER_EVENT_SOURCES)[number];

export interface AssembleLeaderContextInput {
  userId: string;
  interactionMode: LeaderInteractionMode;
  message: string;
  activeProjectId?: string;
  activeConversationId?: string;
  eventSource?: LeaderEventSource;
}

export interface LeaderContextProjectShell {
  id: string;
  name: string;
  status: string;
}

export interface LeaderContextProjectSummary extends LeaderContextProjectShell {
  summary: string;
}

export interface LeaderContextTaskSummary {
  id: string;
  title: string;
  status: string;
  summary: string;
}

export interface LeaderContextArtifactSummary {
  id: string;
  projectId?: string;
  summary: string;
}

export interface LeaderContextMemorySummary {
  id: string;
  projectId?: string;
  summary: string;
  confidence?: number;
}

export interface LeaderContextChatSummary {
  id: string;
  summary: string;
}

export interface LeaderRuntimeConstraints {
  currentRuntime: string;
  internetAllowed: boolean;
  reviewRequiredForSensitiveActions: boolean;
  usagePreference: "low" | "balanced" | "high-value";
}

export interface LeaderContextSeedData {
  activeProjects?: LeaderContextProjectShell[];
  pendingAttentionCount?: number;
  currentProject?: LeaderContextProjectSummary;
  activeTasks?: LeaderContextTaskSummary[];
  artifactSummaries?: LeaderContextArtifactSummary[];
  memorySummaries?: LeaderContextMemorySummary[];
  chatSummaries?: LeaderContextChatSummary[];
  runtimeConstraints?: Partial<LeaderRuntimeConstraints>;
  cacheHit?: boolean;
}

export interface LeaderContextBudgetTargets {
  tier1Max: number;
  tier2Max: number;
  totalMax: number;
}

export interface AssembleLeaderContextOptions {
  seed?: LeaderContextSeedData;
  budgetTargets?: Partial<LeaderContextBudgetTargets>;
}

export interface AssembleLeaderContextResult {
  systemIdentity: string;
  routingRules: string[];
  interaction: {
    mode: LeaderInteractionMode;
    message: string;
    eventSource?: LeaderEventSource;
  };
  tier1: {
    activeProjects: LeaderContextProjectShell[];
    pendingAttentionCount: number;
    runtimeConstraints: LeaderRuntimeConstraints;
  };
  tier2: {
    currentProject?: LeaderContextProjectSummary;
    activeTasks: LeaderContextTaskSummary[];
    artifactSummaries: LeaderContextArtifactSummary[];
    memorySummaries: LeaderContextMemorySummary[];
    chatSummaries: LeaderContextChatSummary[];
  };
  tokenBudget: {
    tier1Approx: number;
    tier2Approx: number;
    totalApprox: number;
  };
  retrievalMeta: {
    usedProjectIds: string[];
    usedArtifactIds: string[];
    usedMemoryIds: string[];
    cacheHit: boolean;
  };
  loggingMeta: {
    durationMs: number;
    retrievalSources: string[];
    trimmed: {
      chatSummaries: number;
      memorySummaries: number;
      artifactSummaries: number;
    };
  };
}

const DEFAULT_ROUTING_RULES = [
  "Answer directly before delegating.",
  "Use the Leader for ambiguity and judgment, not deterministic UI actions.",
  "Keep context compact and prefer summaries over raw transcripts.",
];

const DEFAULT_RUNTIME_CONSTRAINTS: LeaderRuntimeConstraints = {
  currentRuntime: "codex",
  internetAllowed: true,
  reviewRequiredForSensitiveActions: true,
  usagePreference: "low",
};

const DEFAULT_BUDGET_TARGETS: LeaderContextBudgetTargets = {
  tier1Max: 700,
  tier2Max: 1800,
  totalMax: 2500,
};

function normalizeInteractionMode(mode: LeaderInteractionMode): LeaderInteractionMode {
  if (LEADER_INTERACTION_MODES.includes(mode)) {
    return mode;
  }
  return "leader_chat";
}

function normalizeMessage(message: string): string {
  return message.trim().replace(/\s+/g, " ");
}

function approxTokens(value: unknown): number {
  const text = JSON.stringify(value);
  const matches = text.match(/[A-Za-z0-9_-]+/g);
  return Math.max(1, matches?.length ?? 0);
}

function mergeRuntimeConstraints(
  runtimeConstraints?: Partial<LeaderRuntimeConstraints>,
): LeaderRuntimeConstraints {
  return {
    ...DEFAULT_RUNTIME_CONSTRAINTS,
    ...runtimeConstraints,
  };
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values.filter((value) => value.length > 0)));
}

function removeLowestConfidenceMemory(
  memorySummaries: LeaderContextMemorySummary[],
): boolean {
  if (memorySummaries.length === 0) {
    return false;
  }

  let lowestConfidenceIndex = 0;
  let lowestConfidence = memorySummaries[0]?.confidence ?? 0;

  for (let index = 1; index < memorySummaries.length; index += 1) {
    const confidence = memorySummaries[index]?.confidence ?? 0;
    if (confidence < lowestConfidence) {
      lowestConfidence = confidence;
      lowestConfidenceIndex = index;
    }
  }

  memorySummaries.splice(lowestConfidenceIndex, 1);
  return true;
}

export function assembleLeaderContext(
  input: AssembleLeaderContextInput,
  options: AssembleLeaderContextOptions = {},
): AssembleLeaderContextResult {
  const startedAt = Date.now();
  const seed = options.seed ?? {};
  const budgets = {
    ...DEFAULT_BUDGET_TARGETS,
    ...(options.budgetTargets ?? {}),
  };

  const interactionMode = normalizeInteractionMode(input.interactionMode);
  const runtimeConstraints = mergeRuntimeConstraints(seed.runtimeConstraints);

  const tier1 = {
    activeProjects: seed.activeProjects ?? [],
    pendingAttentionCount: seed.pendingAttentionCount ?? 0,
    runtimeConstraints,
  };

  const tier2 = {
    currentProject: seed.currentProject,
    activeTasks: [...(seed.activeTasks ?? [])],
    artifactSummaries: [...(seed.artifactSummaries ?? [])],
    memorySummaries: [...(seed.memorySummaries ?? [])],
    chatSummaries: [...(seed.chatSummaries ?? [])],
  };

  const trimmed = {
    chatSummaries: 0,
    memorySummaries: 0,
    artifactSummaries: 0,
  };

  const recalcTier2Tokens = () =>
    approxTokens({
      currentProject: tier2.currentProject,
      activeTasks: tier2.activeTasks,
      artifactSummaries: tier2.artifactSummaries,
      memorySummaries: tier2.memorySummaries,
      chatSummaries: tier2.chatSummaries,
    });

  while (recalcTier2Tokens() > budgets.tier2Max && tier2.chatSummaries.length > 0) {
    tier2.chatSummaries.shift();
    trimmed.chatSummaries += 1;
  }

  while (recalcTier2Tokens() > budgets.tier2Max && tier2.memorySummaries.length > 1) {
    if (!removeLowestConfidenceMemory(tier2.memorySummaries)) {
      break;
    }
    trimmed.memorySummaries += 1;
  }

  while (recalcTier2Tokens() > budgets.tier2Max && tier2.artifactSummaries.length > 0) {
    tier2.artifactSummaries.shift();
    trimmed.artifactSummaries += 1;
  }

  while (recalcTier2Tokens() > budgets.tier2Max && tier2.memorySummaries.length > 0) {
    if (!removeLowestConfidenceMemory(tier2.memorySummaries)) {
      break;
    }
    trimmed.memorySummaries += 1;
  }

  const systemIdentity =
    "Paperclip Leader is the judgment layer for a local-first personal mission control.";
  const interaction = {
    mode: interactionMode,
    message: normalizeMessage(input.message),
    ...(input.eventSource ? { eventSource: input.eventSource } : {}),
  };

  const tier1Approx = approxTokens({
    systemIdentity,
    routingRules: DEFAULT_ROUTING_RULES,
    interaction,
    tier1,
  });
  const tier2Approx = recalcTier2Tokens();
  const totalApprox = tier1Approx + tier2Approx;

  const retrievalSources = [
    "interaction_metadata",
    "active_project_shell",
    ...((seed.artifactSummaries?.length ?? 0) > 0 ? ["recent_artifacts"] : []),
    ...((seed.memorySummaries?.length ?? 0) > 0 ? ["relevant_memory"] : []),
    ...((seed.chatSummaries?.length ?? 0) > 0 ? ["recent_chat_summaries"] : []),
    "runtime_constraints",
  ];

  return {
    systemIdentity,
    routingRules: DEFAULT_ROUTING_RULES,
    interaction,
    tier1,
    tier2,
    tokenBudget: {
      tier1Approx,
      tier2Approx,
      totalApprox,
    },
    retrievalMeta: {
      usedProjectIds: unique([
        input.activeProjectId ?? "",
        tier2.currentProject?.id ?? "",
      ]),
      usedArtifactIds: unique(tier2.artifactSummaries.map((artifact) => artifact.id)),
      usedMemoryIds: unique(tier2.memorySummaries.map((memory) => memory.id)),
      cacheHit: seed.cacheHit ?? false,
    },
    loggingMeta: {
      durationMs: Date.now() - startedAt,
      retrievalSources,
      trimmed,
    },
  };
}
