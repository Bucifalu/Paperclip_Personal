// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  getRoutineInstanceUiState,
  getWorkspaceLandingPath,
  sortRoutineInstancesForDate,
} from "./routine-instance-view";

describe("routine instance view helpers", () => {
  it("groups and sorts routine instances for a date", () => {
    const result = sortRoutineInstancesForDate([
      {
        id: "done",
        status: "done",
        date: "2026-03-13",
        routine: { name: "Wrap up" },
        completedAt: "2026-03-13T18:00:00.000Z",
      },
      {
        id: "pending",
        status: "pending",
        date: "2026-03-13",
        routine: { name: "Daily review" },
        completedAt: null,
      },
      {
        id: "task-created",
        status: "task_created",
        date: "2026-03-13",
        routine: { name: "Open work" },
        completedAt: null,
      },
    ]);

    expect(result.map((item) => item.id)).toEqual([
      "pending",
      "task-created",
      "done",
    ]);
  });

  it("maps done, skipped, and task-created to stable UI states", () => {
    expect(getRoutineInstanceUiState("done")).toEqual({
      label: "Done",
      tone: "success",
    });
    expect(getRoutineInstanceUiState("skipped")).toEqual({
      label: "Skipped",
      tone: "muted",
    });
    expect(getRoutineInstanceUiState("task_created")).toEqual({
      label: "Task created",
      tone: "accent",
    });
  });

  it("can use Today as the default workspace landing route", () => {
    expect(getWorkspaceLandingPath("PAP")).toBe("/PAP/today");
  });
});
