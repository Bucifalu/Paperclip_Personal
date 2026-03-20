import { describe, expect, it } from "vitest";
import { assembleLeaderContext } from "../services/leader-context.js";

describe("assembleLeaderContext", () => {
  it("assembles compact tiered Leader context with retrieval metadata", () => {
    const result = assembleLeaderContext(
      {
        userId: "user-1",
        interactionMode: "leader_chat",
        message: "Help me move the Leader contract forward.",
        activeProjectId: "project-1",
        activeConversationId: "conversation-1",
        eventSource: "user_message",
      },
      {
        seed: {
          activeProjects: [
            { id: "project-1", name: "Paperclip V3", status: "active" },
            { id: "project-2", name: "Docs cleanup", status: "backlog" },
          ],
          pendingAttentionCount: 3,
          currentProject: {
            id: "project-1",
            name: "Paperclip V3",
            status: "active",
            summary: "Leader-centric migration work in progress.",
          },
          activeTasks: [
            { id: "task-1", title: "Implement T12.5", status: "in_progress", summary: "Assemble Leader context." },
          ],
          artifactSummaries: [
            { id: "artifact-1", projectId: "project-1", summary: "Leader output schema contract." },
          ],
          memorySummaries: [
            {
              id: "memory-1",
              projectId: "project-1",
              summary: "Answer directly before delegating.",
              confidence: 0.9,
            },
          ],
          chatSummaries: [
            { id: "chat-1", summary: "Recent high-signal discussion about keeping context compact." },
          ],
        },
      },
    );

    expect(result.systemIdentity).toContain("Leader");
    expect(result.interaction.mode).toBe("leader_chat");
    expect(result.interaction.eventSource).toBe("user_message");
    expect(result.tier1.activeProjects).toHaveLength(2);
    expect(result.tier1.pendingAttentionCount).toBe(3);
    expect(result.tier2.currentProject?.id).toBe("project-1");
    expect(result.tier2.activeTasks).toHaveLength(1);
    expect(result.retrievalMeta.usedProjectIds).toEqual(["project-1"]);
    expect(result.retrievalMeta.usedArtifactIds).toEqual(["artifact-1"]);
    expect(result.retrievalMeta.usedMemoryIds).toEqual(["memory-1"]);
    expect(result.tokenBudget.totalApprox).toBeGreaterThan(0);
  });

  it("trims tier2 using the documented compression order when the budget is exceeded", () => {
    const result = assembleLeaderContext(
      {
        userId: "user-1",
        interactionMode: "leader_chat",
        message: "Research three competitors and summarize the tradeoffs.",
        activeProjectId: "project-1",
      },
      {
        budgetTargets: {
          tier1Max: 120,
          tier2Max: 45,
          totalMax: 180,
        },
        seed: {
          activeProjects: [{ id: "project-1", name: "Paperclip V3", status: "active" }],
          currentProject: {
            id: "project-1",
            name: "Paperclip V3",
            status: "active",
            summary: "Project summary should survive compression.",
          },
          activeTasks: [
            { id: "task-1", title: "Research flow", status: "in_progress", summary: "Current task summary should stay." },
          ],
          artifactSummaries: [
            { id: "artifact-1", projectId: "project-1", summary: "Old artifact one." },
            { id: "artifact-2", projectId: "project-1", summary: "Old artifact two." },
          ],
          memorySummaries: [
            { id: "memory-high", projectId: "project-1", summary: "High confidence memory.", confidence: 0.95 },
            { id: "memory-low", projectId: "project-1", summary: "Low confidence memory.", confidence: 0.2 },
          ],
          chatSummaries: [
            { id: "chat-1", summary: "Older chat summary one." },
            { id: "chat-2", summary: "Older chat summary two." },
          ],
        },
      },
    );

    expect(result.tokenBudget.tier2Approx).toBeLessThanOrEqual(45);
    expect(result.tier2.currentProject?.id).toBe("project-1");
    expect(result.tier2.activeTasks).toHaveLength(1);
    expect(result.tier2.chatSummaries).toHaveLength(0);
    expect(result.tier2.memorySummaries.find((item) => item.id === "memory-low")).toBeUndefined();
    expect(result.tier2.memorySummaries.find((item) => item.id === "memory-high")).toBeDefined();
  });
});
