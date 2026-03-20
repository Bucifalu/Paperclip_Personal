// @vitest-environment node

import { describe, expect, it } from "vitest";
import type { ConversationMessage } from "@paperclipai/shared";
import { buildConversationRecoveryPreview } from "./conversation-recovery";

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

describe("conversation recovery helper", () => {
  it("prefers the latest summary and only keeps recent messages", () => {
    const recovery = buildConversationRecoveryPreview({
      latestSummary: "Summary: weekly review is in progress.",
      messages: [
        makeMessage("message-1", "user", "Older note", "2026-03-12T08:00:00.000Z"),
        makeMessage("message-2", "agent", "More old context", "2026-03-12T08:01:00.000Z"),
        makeMessage("message-3", "user", "Newest owner note", "2026-03-12T08:02:00.000Z"),
      ],
      recentMessageCount: 1,
    });

    expect(recovery).toEqual({
      summary: "Summary: weekly review is in progress.",
      recentMessages: ["You: Newest owner note"],
      replayMode: "summary_plus_recent",
    });
  });
});
