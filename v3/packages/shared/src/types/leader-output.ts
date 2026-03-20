export const LEADER_ACTIONS = [
  "direct_answer",
  "capture_note",
  "create_or_update_task",
  "delegate",
  "save_memory",
  "follow_up",
  "propose",
] as const;

export type LeaderAction = (typeof LEADER_ACTIONS)[number];

export const LEADER_TASK_MODES = ["create", "update"] as const;
export type LeaderTaskMode = (typeof LEADER_TASK_MODES)[number];

export const LEADER_TASK_PRIORITIES = ["low", "medium", "high"] as const;
export type LeaderTaskPriority = (typeof LEADER_TASK_PRIORITIES)[number];

export const LEADER_FOLLOW_UP_SOURCES = [
  "user_message",
  "artifact_ready",
  "task_blocked",
  "manual_refresh",
] as const;
export type LeaderFollowUpSource = (typeof LEADER_FOLLOW_UP_SOURCES)[number];

export const LEADER_USAGE_BURN_LEVELS = ["low", "medium", "high"] as const;
export type LeaderUsageBurnLevel = (typeof LEADER_USAGE_BURN_LEVELS)[number];

export interface LeaderNoteEffect {
  title: string;
  content: string;
}

export interface LeaderTaskEffect {
  mode: LeaderTaskMode;
  project_ref: string;
  title: string;
  description?: string;
  priority?: LeaderTaskPriority;
  task_ref?: string;
}

export interface LeaderDelegationEffect {
  agent: string;
  goal: string;
  expected_artifact_type: string;
  project_ref: string;
  task_ref?: string;
}

export interface LeaderMemoryEffect {
  title: string;
  summary: string;
  links?: string[];
}

export interface LeaderFollowUpEffect {
  source: LeaderFollowUpSource;
  project_ref?: string;
}

export interface LeaderProposalEffect {
  type: string;
  target: string;
  estimated_usage_burn?: LeaderUsageBurnLevel;
}

export interface LeaderOutputBase<TAction extends LeaderAction, TEffects, TRequiresReview extends boolean> {
  action: TAction;
  user_response: string;
  reasoning: string;
  requires_review: TRequiresReview;
  effects: TEffects;
}

export type LeaderDirectAnswerOutput = LeaderOutputBase<"direct_answer", Record<string, never>, false>;

export type LeaderCaptureNoteOutput = LeaderOutputBase<
  "capture_note",
  { note: LeaderNoteEffect },
  false
>;

export type LeaderCreateOrUpdateTaskOutput = LeaderOutputBase<
  "create_or_update_task",
  { task: LeaderTaskEffect },
  false
>;

export type LeaderDelegateOutput = LeaderOutputBase<
  "delegate",
  { delegation: LeaderDelegationEffect },
  boolean
>;

export type LeaderSaveMemoryOutput = LeaderOutputBase<
  "save_memory",
  { memory: LeaderMemoryEffect },
  false
>;

export type LeaderFollowUpOutput = LeaderOutputBase<
  "follow_up",
  { follow_up: LeaderFollowUpEffect },
  false
>;

export type LeaderProposeOutput = LeaderOutputBase<
  "propose",
  { proposal: LeaderProposalEffect },
  true
>;

export type LeaderOutput =
  | LeaderDirectAnswerOutput
  | LeaderCaptureNoteOutput
  | LeaderCreateOrUpdateTaskOutput
  | LeaderDelegateOutput
  | LeaderSaveMemoryOutput
  | LeaderFollowUpOutput
  | LeaderProposeOutput;
