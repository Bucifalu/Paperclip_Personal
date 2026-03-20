import { describe, expect, it } from "vitest";
import type { ConversationMessage } from "@paperclipai/shared";
import {
  buildConversationRecoveryContext,
  buildDeterministicConversationSummaryRecord,
} from "../services/conversations.js";

function makeMessage(
  id: string,
  role: ConversationMessage["role"],
  content: string,
  createdAt: string,
): ConversationMessage {
  return {
    id,
    conversationId: "conversation-1",
    workspaceId: "workspace-1",
    agentId: "agent-1",
    runId: null,
    role,
    content,
    metadata: null,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
  };
}

describe("conversation summaries", () => {
  it("builds a deterministic summary record for a conversation", () => {
    const summary = buildDeterministicConversationSummaryRecord({
      conversationId: "conversation-1",
      workspaceId: "workspace-1",
      messages: [
        makeMessage("message-1", "user", "Plan the weekly review.", "2026-03-12T08:00:00.000Z"),
        makeMessage("message-2", "agent", "Queued for agent response.", "2026-03-12T08:01:00.000Z"),
        makeMessage("message-3", "agent", "Collected the active tasks and costs.", "2026-03-12T08:02:00.000Z"),
      ],
    });

    expect(summary).toMatchObject({
      conversationId: "conversation-1",
      workspaceId: "workspace-1",
      latestMessageId: "message-3",
      messageCount: 3,
    });
    expect(summary.summary).toContain("Owner");
    expect(summary.summary).toContain("Agent");
  });

  it("uses the latest summary plus recent messages for recovery instead of replaying the full thread", () => {
    const recovery = buildConversationRecoveryContext({
      latestSummary: "Summary: owner asked for the weekly review and the agent collected active tasks.",
      messages: [
        makeMessage("message-1", "user", "Older context 1", "2026-03-12T08:00:00.000Z"),
        makeMessage("message-2", "agent", "Older context 2", "2026-03-12T08:01:00.000Z"),
        makeMessage("message-3", "user", "Recent context 1", "2026-03-12T08:02:00.000Z"),
        makeMessage("message-4", "agent", "Recent context 2", "2026-03-12T08:03:00.000Z"),
      ],
      recentMessageCount: 2,
    });

    expect(recovery).toEqual({
      latestSummary: "Summary: owner asked for the weekly review and the agent collected active tasks.",
      recentMessages: ["user: Recent context 1", "agent: Recent context 2"],
      usedFullTranscript: false,
    });
  });
});
