import {
  createLeaderOutputFallback,
  safeParseLeaderOutput,
  type LeaderAction,
  type LeaderOutput,
} from "@paperclipai/shared";
import type { AssembleLeaderContextResult } from "./leader-context.js";

export interface LeaderRuntimeRequest {
  message: string;
  context: AssembleLeaderContextResult;
}

export interface LeaderRuntimeInstrumentation {
  latencyMs: number;
  inputTokensApprox: number;
  outputTokensApprox: number;
  totalTokensApprox: number;
  validationError?: string;
}

export interface LeaderRuntimeResult {
  runtime: "codex";
  decision: LeaderOutput;
  rawOutput: unknown;
  usedFallback: boolean;
  instrumentation: LeaderRuntimeInstrumentation;
}

export interface CreateLeaderRuntimeServiceOptions {
  invokePrimaryRuntime?: (input: LeaderRuntimeRequest) => Promise<unknown> | unknown;
  now?: () => number;
}

const researchPattern =
  /\b(research|compare|competitor|competitors|investigate|analy[sz]e|benchmark|survey)\b/i;
const taskPattern =
  /\b(create (?:a )?task|todo|to do|follow up|track|implement|ship|build)\b/i;
const notePattern = /^(capture (?:this )?note|note(?:\s+this)?)/i;
const memoryPattern = /^(remember|save (?:this )?(?:rule|memory)|save to memory|memorize)/i;
const proposalPattern = /\b(should we|propose|recommend)\b.*\b(enable|switch|adopt)\b/i;

function normalizeMessage(message: string): string {
  return message.trim().replace(/\s+/g, " ");
}

function extractContent(message: string): string {
  const trimmed = normalizeMessage(message);
  const colonIndex = trimmed.indexOf(":");
  if (colonIndex >= 0) {
    const afterColon = trimmed.slice(colonIndex + 1).trim();
    if (afterColon.length > 0) return afterColon;
  }
  return trimmed;
}

function toSentenceCase(value: string): string {
  if (value.length === 0) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function deriveTitle(message: string, fallback: string): string {
  const content = extractContent(message)
    .replace(/^(create (?:a )?task to|create task to|capture (?:this )?note|note(?:\s+this)?|remember(?: this rule)?)/i, "")
    .replace(/[.?!]+$/, "")
    .trim();

  if (!content) {
    return fallback;
  }

  return toSentenceCase(content);
}

function classifyAction(message: string): LeaderAction {
  if (memoryPattern.test(message)) {
    return "save_memory";
  }
  if (notePattern.test(message)) {
    return "capture_note";
  }
  if (proposalPattern.test(message)) {
    return "propose";
  }
  if (researchPattern.test(message)) {
    return "delegate";
  }
  if (taskPattern.test(message)) {
    return "create_or_update_task";
  }
  return "direct_answer";
}

export function buildHeuristicLeaderOutput(message: string): LeaderOutput {
  const action = classifyAction(message);
  const normalized = normalizeMessage(message);

  switch (action) {
    case "save_memory": {
      const summary = extractContent(message);
      return {
        action,
        user_response: "I extracted that into reusable memory.",
        reasoning: "This looks like a durable rule worth resurfacing later.",
        requires_review: false,
        effects: {
          memory: {
            title: deriveTitle(message, "Leader memory"),
            summary,
            links: ["workspace:active"],
          },
        },
      };
    }
    case "capture_note": {
      const content = extractContent(message);
      return {
        action,
        user_response: "I captured that as a note so it can be shaped later.",
        reasoning: "The input should be preserved, but it is not execution work yet.",
        requires_review: false,
        effects: {
          note: {
            title: deriveTitle(message, "Captured note"),
            content,
          },
        },
      };
    }
    case "propose":
      return {
        action,
        user_response: "I recommend treating that as a lightweight proposal for review.",
        reasoning: "This is a structural change that should be reviewed before it is applied.",
        requires_review: true,
        effects: {
          proposal: {
            type: "structural_change",
            target: deriveTitle(message, "Leader proposal"),
            estimated_usage_burn: "medium",
          },
        },
      };
    case "delegate":
      return {
        action,
        user_response: "I am routing this to the research specialist because it needs focused execution.",
        reasoning: "A compact research delegation is more useful than a shallow direct answer here.",
        requires_review: false,
        effects: {
          delegation: {
            agent: "research",
            goal: deriveTitle(message, "Research request"),
            expected_artifact_type: "report",
            project_ref: "active",
            task_ref: "current",
          },
        },
      };
    case "create_or_update_task":
      return {
        action,
        user_response: "I turned that into durable task work linked to the active project.",
        reasoning: "This request should persist as project work instead of staying only in chat.",
        requires_review: false,
        effects: {
          task: {
            mode: "create",
            project_ref: "active",
            title: deriveTitle(message, "Leader task"),
            description: normalized,
            priority: "high",
          },
        },
      };
    case "direct_answer":
    default:
      return {
        action: "direct_answer",
        user_response:
          "The next best step is to keep the Leader contract small, validate output before effects, and only delegate when focused execution clearly adds value.",
        reasoning: "This can be answered directly from the current V3 contract without specialist execution.",
        requires_review: false,
        effects: {},
      };
  }
}

function approxTokens(value: unknown): number {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  const matches = text.match(/[A-Za-z0-9_-]+/g);
  return Math.max(1, matches?.length ?? 0);
}

function normalizeRuntimeOutput(rawOutput: unknown): unknown {
  if (typeof rawOutput !== "string") {
    return rawOutput;
  }

  try {
    return JSON.parse(rawOutput);
  } catch {
    return rawOutput;
  }
}

export function createLeaderRuntimeService(options: CreateLeaderRuntimeServiceOptions = {}) {
  const invokePrimaryRuntime =
    options.invokePrimaryRuntime ??
    (async (input: LeaderRuntimeRequest) => buildHeuristicLeaderOutput(input.message));
  const now = options.now ?? Date.now;

  return {
    async run(input: LeaderRuntimeRequest): Promise<LeaderRuntimeResult> {
      const startedAt = now();
      const rawOutput = await invokePrimaryRuntime(input);
      const normalizedOutput = normalizeRuntimeOutput(rawOutput);
      const parsed = safeParseLeaderOutput(normalizedOutput);
      const latencyMs = Math.max(0, now() - startedAt);
      const inputTokensApprox = approxTokens({
        message: input.message,
        context: input.context,
      });
      const outputTokensApprox = approxTokens(normalizedOutput);

      if (parsed.success) {
        return {
          runtime: "codex",
          decision: parsed.data,
          rawOutput,
          usedFallback: false,
          instrumentation: {
            latencyMs,
            inputTokensApprox,
            outputTokensApprox,
            totalTokensApprox: inputTokensApprox + outputTokensApprox,
          },
        };
      }

      return {
        runtime: "codex",
        decision: createLeaderOutputFallback(),
        rawOutput,
        usedFallback: true,
        instrumentation: {
          latencyMs,
          inputTokensApprox,
          outputTokensApprox,
          totalTokensApprox: inputTokensApprox + outputTokensApprox,
          validationError: parsed.error.message,
        },
      };
    },
  };
}
