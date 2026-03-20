// @vitest-environment node

import { describe, expect, it } from "vitest";
import type { Conversation, ConversationMessage } from "@paperclipai/shared";
import {
  canSubmitConversationMessage,
  groupConversationMessages,
  sortConversations,
} from "./conversation-thread";

function makeConversation(
  id: string,
  overrides: Partial<Conversation> = {},
): Conversation {
  return {
    id,
    workspaceId: "workspace-1",
    agentId: "agent-1",
    areaId: null,
    projectId: null,
    taskId: null,
    title: `Chat ${id}`,
    isPinned: false,
    isArchived: false,
    archivedAt: null,
    createdAt: new Date("2026-03-12T00:00:00.000Z"),
    updatedAt: new Date("2026-03-12T00:00:00.000Z"),
    ...overrides,
  };
}

function makeMessage(
  id: string,
  role: ConversationMessage["role"],
  createdAt: string,
  overrides: Partial<ConversationMessage> = {},
): ConversationMessage {
  return {
    id,
    conversationId: "conversation-1",
    workspaceId: "workspace-1",
    agentId: "agent-1",
    runId: null,
    role,
    content: `${role}:${id}`,
    metadata: null,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
    ...overrides,
  };
}

describe("conversation thread helpers", () => {
  it("sorts pinned conversations before more recent unpinned ones", () => {
    const sorted = sortConversations([
      makeConversation("old-pinned", {
        isPinned: true,
        updatedAt: new Date("2026-03-11T08:00:00.000Z"),
      }),
      makeConversation("new-unpinned", {
        isPinned: false,
        updatedAt: new Date("2026-03-12T10:00:00.000Z"),
      }),
      makeConversation("new-pinned", {
        isPinned: true,
        updatedAt: new Date("2026-03-12T09:00:00.000Z"),
      }),
    ]);

    expect(sorted.map((conversation) => conversation.id)).toEqual([
      "new-pinned",
      "old-pinned",
      "new-unpinned",
    ]);
  });

  it("groups adjacent thread messages by speaker identity", () => {
    const grouped = groupConversationMessages([
      makeMessage("1", "user", "2026-03-12T08:00:00.000Z"),
      makeMessage("2", "user", "2026-03-12T08:01:00.000Z"),
      makeMessage("3", "agent", "2026-03-12T08:02:00.000Z"),
      makeMessage("4", "agent", "2026-03-12T08:03:00.000Z", {
        runId: "run-1",
      }),
      makeMessage("5", "user", "2026-03-12T08:04:00.000Z", {
        agentId: "agent-2",
      }),
    ]);

    expect(grouped).toHaveLength(3);
    expect(grouped[0]).toMatchObject({
      role: "user",
      agentId: "agent-1",
      messageIds: ["1", "2"],
    });
    expect(grouped[1]).toMatchObject({
      role: "agent",
      agentId: "agent-1",
      messageIds: ["3", "4"],
    });
    expect(grouped[2]).toMatchObject({
      role: "user",
      agentId: "agent-2",
      messageIds: ["5"],
    });
  });

  it("rejects empty composer submissions after trimming", () => {
    expect(canSubmitConversationMessage("")).toBe(false);
    expect(canSubmitConversationMessage("   \n\t  ")).toBe(false);
    expect(canSubmitConversationMessage(" review this week ")).toBe(true);
  });
});
