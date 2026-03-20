import { z } from "zod";
import {
  LEADER_ACTIONS,
  LEADER_FOLLOW_UP_SOURCES,
  LEADER_TASK_MODES,
  LEADER_TASK_PRIORITIES,
  LEADER_USAGE_BURN_LEVELS,
  type LeaderDirectAnswerOutput,
  type LeaderOutput,
} from "../types/leader-output.js";

const leaderResponseTextSchema = z.string().trim().min(1);
const leaderReasoningSchema = z.string().trim().min(1).max(500);
const leaderRefSchema = z.string().trim().min(1);

const leaderBaseSchema = z.object({
  user_response: leaderResponseTextSchema,
  reasoning: leaderReasoningSchema,
});

const leaderDirectAnswerSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[0]),
    requires_review: z.literal(false),
    effects: z.object({}).strict(),
  })
  .strict();

const leaderCaptureNoteSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[1]),
    requires_review: z.literal(false),
    effects: z
      .object({
        note: z
          .object({
            title: z.string().trim().min(1),
            content: z.string().trim().min(1),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

const leaderCreateOrUpdateTaskSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[2]),
    requires_review: z.literal(false),
    effects: z
      .object({
        task: z
          .object({
            mode: z.enum(LEADER_TASK_MODES),
            project_ref: leaderRefSchema,
            title: z.string().trim().min(1),
            description: z.string().trim().min(1).optional(),
            priority: z.enum(LEADER_TASK_PRIORITIES).optional(),
            task_ref: leaderRefSchema.optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

const leaderDelegateSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[3]),
    requires_review: z.boolean(),
    effects: z
      .object({
        delegation: z
          .object({
            agent: z.string().trim().min(1),
            goal: z.string().trim().min(1),
            expected_artifact_type: z.string().trim().min(1),
            project_ref: leaderRefSchema,
            task_ref: leaderRefSchema.optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

const leaderSaveMemorySchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[4]),
    requires_review: z.literal(false),
    effects: z
      .object({
        memory: z
          .object({
            title: z.string().trim().min(1),
            summary: z.string().trim().min(1),
            links: z.array(z.string().trim().min(1)).optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

const leaderFollowUpSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[5]),
    requires_review: z.literal(false),
    effects: z
      .object({
        follow_up: z
          .object({
            source: z.enum(LEADER_FOLLOW_UP_SOURCES),
            project_ref: leaderRefSchema.optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

const leaderProposeSchema = leaderBaseSchema
  .extend({
    action: z.literal(LEADER_ACTIONS[6]),
    requires_review: z.literal(true),
    effects: z
      .object({
        proposal: z
          .object({
            type: z.string().trim().min(1),
            target: z.string().trim().min(1),
            estimated_usage_burn: z.enum(LEADER_USAGE_BURN_LEVELS).optional(),
          })
          .strict(),
      })
      .strict(),
  })
  .strict();

export const leaderOutputSchema: z.ZodType<LeaderOutput> = z.discriminatedUnion("action", [
  leaderDirectAnswerSchema,
  leaderCaptureNoteSchema,
  leaderCreateOrUpdateTaskSchema,
  leaderDelegateSchema,
  leaderSaveMemorySchema,
  leaderFollowUpSchema,
  leaderProposeSchema,
]);

export const INVALID_LEADER_OUTPUT_FALLBACK_MESSAGE =
  "I could not safely apply that Leader decision, so I kept this turn as a direct answer.";

export const INVALID_LEADER_OUTPUT_FALLBACK_REASONING =
  "Leader output failed schema validation, so no side effects were applied.";

export function createLeaderOutputFallback(
  userResponse = INVALID_LEADER_OUTPUT_FALLBACK_MESSAGE,
): LeaderDirectAnswerOutput {
  return {
    action: "direct_answer",
    user_response: userResponse,
    reasoning: INVALID_LEADER_OUTPUT_FALLBACK_REASONING,
    requires_review: false,
    effects: {},
  };
}

export type SafeParseLeaderOutputResult =
  | {
      success: true;
      data: LeaderOutput;
    }
  | {
      success: false;
      error: z.ZodError<LeaderOutput>;
      fallback: LeaderDirectAnswerOutput;
    };

export function parseLeaderOutput(input: unknown): LeaderOutput {
  return leaderOutputSchema.parse(input);
}

export function safeParseLeaderOutput(input: unknown): SafeParseLeaderOutputResult {
  const result = leaderOutputSchema.safeParse(input);

  if (result.success) {
    return result;
  }

  return {
    success: false,
    error: result.error,
    fallback: createLeaderOutputFallback(),
  };
}
