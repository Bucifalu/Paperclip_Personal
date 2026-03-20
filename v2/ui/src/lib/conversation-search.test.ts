// @vitest-environment node

import { describe, expect, it } from "vitest";
import type { Conversation } from "@paperclipai/shared";
import { filterConversationList } from "./conversation-search";

type SearchableConversation = Conversation & { latestSummary?: string | null };

function makeConversation(
  id: string,
  overrides: Partial<SearchableConversation> = {},
): SearchableConversation {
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
    latestSummary: null,
    ...overrides,
  };
}

describe("conversation search helpers", () => {
  it("searches by title and latest summary", () => {
    const results = filterConversationList(
      [
        makeConversation("title-hit", { title: "Weekly review", updatedAt: new Date("2026-03-12T10:00:00.000Z") }),
        makeConversation("summary-hit", {
          title: "Planning",
          latestSummary: "Discussed the weekly review and next steps.",
          updatedAt: new Date("2026-03-12T09:00:00.000Z"),
        }),
        makeConversation("miss", { title: "Travel", latestSummary: "Trip packing list." }),
      ],
      { query: "weekly review" },
    );

    expect(results.map((conversation) => conversation.id)).toEqual(["title-hit", "summary-hit"]);
  });

  it("sorts pinned conversations before unpinned matches", () => {
    const results = filterConversationList(
      [
        makeConversation("unpinned-newer", {
          title: "Roadmap",
          updatedAt: new Date("2026-03-12T10:00:00.000Z"),
        }),
        makeConversation("pinned-older", {
          title: "Roadmap notes",
          isPinned: true,
          updatedAt: new Date("2026-03-12T08:00:00.000Z"),
        }),
      ],
      { query: "roadmap" },
    );

    expect(results.map((conversation) => conversation.id)).toEqual(["pinned-older", "unpinned-newer"]);
  });

  it("excludes archived conversations unless explicitly requested", () => {
    const conversations = [
      makeConversation("active"),
      makeConversation("archived", {
        isArchived: true,
        archivedAt: new Date("2026-03-12T11:00:00.000Z"),
      }),
    ];

    expect(filterConversationList(conversations).map((conversation) => conversation.id)).toEqual(["active"]);
    expect(
      filterConversationList(conversations, { includeArchived: true }).map((conversation) => conversation.id),
    ).toEqual(["active", "archived"]);
  });
});
