// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  buildPauseTaskUpdate,
  buildResumeTaskUpdate,
  taskStatusOptions,
} from "./task-detail-actions";

describe("task detail actions", () => {
  it("builds a pause update for active tasks", () => {
    expect(buildPauseTaskUpdate({ status: "in_progress", pausedPreviousStatus: null })).toEqual({
      status: "paused",
      pauseReason: "Paused by owner",
    });
  });

  it("does not build a pause update for paused or terminal tasks", () => {
    expect(buildPauseTaskUpdate({ status: "paused", pausedPreviousStatus: "in_progress" })).toBeNull();
    expect(buildPauseTaskUpdate({ status: "done", pausedPreviousStatus: null })).toBeNull();
    expect(buildPauseTaskUpdate({ status: "cancelled", pausedPreviousStatus: null })).toBeNull();
  });

  it("builds a resume update from the previous status", () => {
    expect(buildResumeTaskUpdate({ status: "paused", pausedPreviousStatus: "in_progress" })).toEqual({
      status: "in_progress",
    });
  });

  it("falls back to todo when the previous status is missing or invalid", () => {
    expect(buildResumeTaskUpdate({ status: "paused", pausedPreviousStatus: null })).toEqual({
      status: "todo",
    });
    expect(buildResumeTaskUpdate({ status: "paused", pausedPreviousStatus: "paused" })).toEqual({
      status: "todo",
    });
  });

  it("includes paused in the selectable task statuses", () => {
    expect(taskStatusOptions.map((option) => option.value)).toContain("paused");
  });
});
