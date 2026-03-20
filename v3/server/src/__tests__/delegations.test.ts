import { describe, expect, it, vi } from "vitest";
import type { LeaderOutput } from "@paperclipai/shared";
import { createDelegationService } from "../services/delegations.js";
import { leaderService } from "../services/leader.js";

describe("leader delegations", () => {
  it("delegates a research-style request and returns a synthesized artifact result", async () => {
    const delegateDecision: LeaderOutput = {
      action: "delegate",
      user_response: "I am routing this to the research specialist because it needs focused execution.",
      reasoning: "A compact research delegation is more useful than a shallow direct answer here.",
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
    };

    const runtimeService = {
      run: vi.fn().mockResolvedValue({
        runtime: "codex" as const,
        decision: delegateDecision,
        rawOutput: delegateDecision,
        usedFallback: false,
        instrumentation: {
          latencyMs: 11,
          inputTokensApprox: 120,
          outputTokensApprox: 42,
          totalTokensApprox: 162,
        },
      }),
    };

    const executeSpecialist = vi.fn().mockResolvedValue({
      status: "completed" as const,
      summary: "Compared Notion, Coda, and Asana and identified clear positioning gaps.",
      artifact: {
        type: "report",
        title: "Competitor positioning snapshot",
        body: "## Findings\n- Notion leads on breadth.\n- Coda leads on flexibility.\n- Asana leads on execution clarity.",
      },
      recommendedNextStep: "Turn the strongest differentiators into a positioning brief.",
    });

    const service = leaderService({
      runtimeService,
      delegationService: createDelegationService({
        executeSpecialist,
      }),
    });

    const decision = await service.decide({
      message: "Research three Notion competitors and compare their positioning.",
      interactionMode: "leader_chat",
    });

    expect(executeSpecialist).toHaveBeenCalledWith(
      expect.objectContaining({
        specialist: "research",
        goal: "Compare three competitor positioning strategies",
        expectedArtifactType: "report",
        constraints: expect.objectContaining({
          runtime: "codex",
          internetAllowed: true,
          reviewRequiredForSensitiveActions: true,
          usagePreference: "low",
        }),
      }),
    );
    expect(decision.action).toBe("delegate");
    expect(decision.user_response).toContain("Competitor positioning snapshot");
    expect(decision.user_response).toContain(
      "Compared Notion, Coda, and Asana and identified clear positioning gaps.",
    );
    expect(decision.user_response).toContain(
      "Turn the strongest differentiators into a positioning brief.",
    );
  });
});
