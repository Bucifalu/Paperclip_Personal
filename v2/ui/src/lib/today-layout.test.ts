// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  TODAY_SECTION_ORDER,
  getTodayEmptyState,
  sortFocusItems,
} from "./today-layout";

describe("today layout helpers", () => {
  it("defines the Today page sections in the approved order", () => {
    expect(TODAY_SECTION_ORDER).toEqual([
      "daily-note",
      "focus",
      "today-tasks",
      "agent-inbox",
      "recent-chats",
      "due-routines",
    ]);
  });

  it("maps empty states for each Today section", () => {
    expect(getTodayEmptyState("daily-note")).toContain("Start your day");
    expect(getTodayEmptyState("focus")).toContain("focus");
    expect(getTodayEmptyState("today-tasks")).toContain("Nothing urgent");
    expect(getTodayEmptyState("agent-inbox")).toContain("quiet");
    expect(getTodayEmptyState("recent-chats")).toContain("No recent chats");
    expect(getTodayEmptyState("due-routines")).toContain("No routines due");
  });

  it("sorts focus items by position, then open before completed, then recency", () => {
    const result = sortFocusItems([
      {
        id: "completed-later",
        title: "Completed later",
        position: 1,
        completedAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        id: "open-earlier",
        title: "Open earlier",
        position: 1,
        completedAt: null,
        updatedAt: "2026-03-13T08:00:00.000Z",
      },
      {
        id: "top",
        title: "Top",
        position: 0,
        completedAt: null,
        updatedAt: "2026-03-13T07:00:00.000Z",
      },
    ]);

    expect(result.map((item) => item.id)).toEqual([
      "top",
      "open-earlier",
      "completed-later",
    ]);
  });
});
