import { describe, expect, it } from "vitest";
import {
  aggregateAgentInbox,
  aggregateRecentChats,
  aggregateTodayTasks,
  summarizePendingGates,
} from "../services/today.js";

describe("today aggregation helpers", () => {
  it("includes scheduled, due, and overdue active tasks", () => {
    const result = aggregateTodayTasks([
      {
        id: "task-overdue",
        title: "Past due",
        status: "in_progress",
        priority: "high",
        taskType: "task",
        dueAt: new Date("2026-03-12T09:00:00.000Z"),
        scheduledFor: null,
      },
      {
        id: "task-due",
        title: "Due today",
        status: "todo",
        priority: "medium",
        taskType: "task",
        dueAt: new Date("2026-03-13T17:00:00.000Z"),
        scheduledFor: null,
      },
      {
        id: "task-scheduled",
        title: "Scheduled today",
        status: "backlog",
        priority: "low",
        taskType: "task",
        dueAt: null,
        scheduledFor: new Date("2026-03-13T08:00:00.000Z"),
      },
      {
        id: "task-future",
        title: "Future",
        status: "todo",
        priority: "low",
        taskType: "task",
        dueAt: new Date("2026-03-20T08:00:00.000Z"),
        scheduledFor: null,
      },
      {
        id: "task-done",
        title: "Done already",
        status: "done",
        priority: "medium",
        taskType: "task",
        dueAt: new Date("2026-03-10T08:00:00.000Z"),
        scheduledFor: null,
      },
    ], "2026-03-13");

    expect(result.map((task) => task.id)).toEqual([
      "task-overdue",
      "task-due",
      "task-scheduled",
    ]);
  });

  it("only keeps owner-relevant inbox signals", () => {
    const result = aggregateAgentInbox([
      {
        id: "gate-1",
        action: "gate.created",
        entityType: "gate",
        entityId: "gate-1",
        details: { type: "send_email" },
        createdAt: new Date("2026-03-13T10:00:00.000Z"),
      },
      {
        id: "task-1",
        action: "task.updated",
        entityType: "task",
        entityId: "task-1",
        details: { status: "blocked", title: "Waiting on owner" },
        createdAt: new Date("2026-03-13T09:00:00.000Z"),
      },
      {
        id: "agent-1",
        action: "agent.paused",
        entityType: "agent",
        entityId: "agent-1",
        details: { name: "Planner" },
        createdAt: new Date("2026-03-13T08:00:00.000Z"),
      },
      {
        id: "chat-1",
        action: "conversation.created",
        entityType: "conversation",
        entityId: "chat-1",
        details: { title: "Ignore me" },
        createdAt: new Date("2026-03-13T07:00:00.000Z"),
      },
    ]);

    expect(result.map((item) => item.id)).toEqual(["gate-1", "task-1", "agent-1"]);
    expect(result[0]).toMatchObject({
      kind: "gate",
      title: "Gate pending",
    });
  });

  it("limits and sorts recent chats by relevance and recency", () => {
    const result = aggregateRecentChats([
      {
        id: "chat-1",
        title: "Pinned older",
        latestSummary: "Keep this near the top",
        updatedAt: new Date("2026-03-13T07:00:00.000Z"),
        isPinned: true,
      },
      {
        id: "chat-2",
        title: "Newest",
        latestSummary: "Most recent",
        updatedAt: new Date("2026-03-13T10:00:00.000Z"),
        isPinned: false,
      },
      {
        id: "chat-3",
        title: "Second newest",
        latestSummary: "Recent",
        updatedAt: new Date("2026-03-13T09:00:00.000Z"),
        isPinned: false,
      },
      {
        id: "chat-4",
        title: "Third newest",
        latestSummary: "Recent",
        updatedAt: new Date("2026-03-13T08:30:00.000Z"),
        isPinned: false,
      },
      {
        id: "chat-5",
        title: "Fourth newest",
        latestSummary: "Recent",
        updatedAt: new Date("2026-03-13T08:00:00.000Z"),
        isPinned: false,
      },
      {
        id: "chat-6",
        title: "Fifth newest",
        latestSummary: "Recent",
        updatedAt: new Date("2026-03-13T06:00:00.000Z"),
        isPinned: false,
      },
    ]);

    expect(result.map((chat) => chat.id)).toEqual([
      "chat-1",
      "chat-2",
      "chat-3",
      "chat-4",
      "chat-5",
    ]);
  });

  it("summarizes pending gates into the Today payload", () => {
    const result = summarizePendingGates([
      {
        id: "gate-1",
        type: "send_email",
        status: "pending",
        createdAt: new Date("2026-03-13T10:00:00.000Z"),
      },
      {
        id: "gate-2",
        type: "high_cost_run",
        status: "approved",
        createdAt: new Date("2026-03-13T09:00:00.000Z"),
      },
    ]);

    expect(result).toEqual([
      {
        id: "gate-1",
        type: "send_email",
        status: "pending",
        requestedAt: new Date("2026-03-13T10:00:00.000Z"),
      },
    ]);
  });
});
