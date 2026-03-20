// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  buildCreateIssueInput,
  validateIssueSchedule,
} from "./new-issue-draft";

describe("new issue draft helpers", () => {
  it("accepts schedules where the due date is the same day or later", () => {
    expect(
      validateIssueSchedule({
        scheduledFor: "2026-03-12",
        dueAt: "2026-03-12",
      }),
    ).toBeNull();

    expect(
      validateIssueSchedule({
        scheduledFor: "2026-03-12",
        dueAt: "2026-03-14",
      }),
    ).toBeNull();
  });

  it("rejects schedules where the due date is before the start date", () => {
    expect(
      validateIssueSchedule({
        scheduledFor: "2026-03-12",
        dueAt: "2026-03-11",
      }),
    ).toBe("Due date cannot be earlier than the start date.");
  });

  it("builds the create payload with labels and dates", () => {
    expect(
      buildCreateIssueInput({
        title: "Finish workspace stabilization",
        description: "Repair the task dialog",
        status: "todo",
        priority: "high",
        assigneeId: "agent-1",
        projectId: "project-1",
        labelIds: ["label-1", "label-2"],
        scheduledFor: "2026-03-15",
        dueAt: "2026-03-18",
      }),
    ).toEqual({
      title: "Finish workspace stabilization",
      description: "Repair the task dialog",
      status: "todo",
      priority: "high",
      assigneeAgentId: "agent-1",
      projectId: "project-1",
      labelIds: ["label-1", "label-2"],
      scheduledFor: "2026-03-15",
      dueAt: "2026-03-18",
    });
  });

  it("omits empty optional fields from the create payload", () => {
    expect(
      buildCreateIssueInput({
        title: "Create task",
        description: "   ",
        status: "todo",
        priority: "",
        assigneeId: "",
        projectId: "",
        labelIds: [],
        scheduledFor: "",
        dueAt: "",
      }),
    ).toEqual({
      title: "Create task",
      status: "todo",
      priority: "medium",
    });
  });
});
