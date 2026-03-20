import { describe, expect, it } from "vitest";
import { createLeaderRuntimeService } from "../services/leader-runtime.js";

describe("leaderRuntimeService", () => {
  it("calls the configured primary runtime and returns validated leader output", async () => {
    const runtime = createLeaderRuntimeService({
      invokePrimaryRuntime: async () => ({
        action: "delegate",
        user_response: "I am routing this to research.",
        reasoning: "Focused research execution is needed.",
        requires_review: false,
        effects: {
          delegation: {
            agent: "research",
            goal: "Compare three competitor positioning strategies",
            expected_artifact_type: "report",
            project_ref: "active",
            task_ref: "current",
          },
        },
      }),
    });

    const result = await runtime.run({
      message: "Research three competitors and compare their positioning.",
      context: {
        systemIdentity: "Paperclip Leader",
        routingRules: ["Answer directly before delegating."],
        interaction: {
          mode: "leader_chat",
          message: "Research three competitors and compare their positioning.",
        },
        tier1: {
          activeProjects: [],
          pendingAttentionCount: 0,
          runtimeConstraints: {
            currentRuntime: "codex",
            internetAllowed: true,
            reviewRequiredForSensitiveActions: true,
            usagePreference: "low",
          },
        },
        tier2: {
          activeTasks: [],
          artifactSummaries: [],
          memorySummaries: [],
          chatSummaries: [],
        },
        tokenBudget: {
          tier1Approx: 20,
          tier2Approx: 10,
          totalApprox: 30,
        },
        retrievalMeta: {
          usedProjectIds: [],
          usedArtifactIds: [],
          usedMemoryIds: [],
          cacheHit: false,
        },
        loggingMeta: {
          durationMs: 1,
          retrievalSources: ["interaction_metadata", "runtime_constraints"],
          trimmed: {
            chatSummaries: 0,
            memorySummaries: 0,
            artifactSummaries: 0,
          },
        },
      },
    });

    expect(result.runtime).toBe("codex");
    expect(result.usedFallback).toBe(false);
    expect(result.decision.action).toBe("delegate");
    if (result.decision.action !== "delegate") {
      throw new Error("expected delegate decision");
    }
    expect(result.decision.effects.delegation.agent).toBe("research");
    expect(result.instrumentation.latencyMs).toBeGreaterThanOrEqual(0);
  });

  it("falls back safely when the runtime output is invalid", async () => {
    const runtime = createLeaderRuntimeService({
      invokePrimaryRuntime: async () => ({
        action: "delegate",
        user_response: "I am routing this work.",
        reasoning: "Needs specialist execution.",
        requires_review: false,
        effects: {
          task: {
            mode: "create",
            project_ref: "active",
            title: "Wrong effect shape",
          },
        },
      }),
    });

    const result = await runtime.run({
      message: "Research this topic for me.",
      context: {
        systemIdentity: "Paperclip Leader",
        routingRules: ["Answer directly before delegating."],
        interaction: {
          mode: "leader_chat",
          message: "Research this topic for me.",
        },
        tier1: {
          activeProjects: [],
          pendingAttentionCount: 0,
          runtimeConstraints: {
            currentRuntime: "codex",
            internetAllowed: true,
            reviewRequiredForSensitiveActions: true,
            usagePreference: "low",
          },
        },
        tier2: {
          activeTasks: [],
          artifactSummaries: [],
          memorySummaries: [],
          chatSummaries: [],
        },
        tokenBudget: {
          tier1Approx: 20,
          tier2Approx: 10,
          totalApprox: 30,
        },
        retrievalMeta: {
          usedProjectIds: [],
          usedArtifactIds: [],
          usedMemoryIds: [],
          cacheHit: false,
        },
        loggingMeta: {
          durationMs: 1,
          retrievalSources: ["interaction_metadata", "runtime_constraints"],
          trimmed: {
            chatSummaries: 0,
            memorySummaries: 0,
            artifactSummaries: 0,
          },
        },
      },
    });

    expect(result.usedFallback).toBe(true);
    expect(result.decision.action).toBe("direct_answer");
    expect(result.instrumentation.validationError).toBeDefined();
  });
});
