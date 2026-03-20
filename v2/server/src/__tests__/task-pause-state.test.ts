import { describe, expect, it } from "vitest";
import { deriveTaskPausePatch, isPausedTaskStatus } from "../services/task-pause-state.js";

describe("task pause state", () => {
  it("captures previous status and actor metadata when pausing", () => {
    const pausedAt = new Date("2026-03-12T18:30:00.000Z");

    expect(
      deriveTaskPausePatch({
        existingStatus: "in_progress",
        existingPausedPreviousStatus: null,
        nextStatus: "paused",
        actorAgentId: "agent-1",
        actorUserId: null,
        pauseReason: "Owner paused it",
        now: pausedAt,
      }),
    ).toEqual({
      pausedAt,
      pausedByAgentId: "agent-1",
      pausedByUserId: null,
      pauseReason: "Owner paused it",
      pausedPreviousStatus: "in_progress",
    });
  });

  it("clears pause metadata when leaving paused state", () => {
    expect(
      deriveTaskPausePatch({
        existingStatus: "paused",
        existingPausedPreviousStatus: "in_progress",
        nextStatus: "in_progress",
        actorAgentId: null,
        actorUserId: "local-board",
        pauseReason: null,
        now: new Date("2026-03-12T18:30:00.000Z"),
      }),
    ).toEqual({
      pausedAt: null,
      pausedByAgentId: null,
      pausedByUserId: null,
      pauseReason: null,
      pausedPreviousStatus: null,
    });
  });

  it("treats only paused tasks as execution-blocking", () => {
    expect(isPausedTaskStatus("paused")).toBe(true);
    expect(isPausedTaskStatus("todo")).toBe(false);
    expect(isPausedTaskStatus("in_progress")).toBe(false);
    expect(isPausedTaskStatus(null)).toBe(false);
  });
});
