import { describe, expect, it } from "vitest";
import { dailyNotes, routineInstances, routines, todayFocusItems } from "./index.js";
import {
  createRoutineSchema,
  createTodayFocusItemSchema,
  type DailyNote,
  type Routine,
  type RoutineInstance,
  type TodayFocusItem,
  type TodayPayload,
  upsertDailyNoteSchema,
} from "@paperclipai/shared";

describe("today and routine schema exports", () => {
  it("exposes workspace-first today tables", () => {
    expect(dailyNotes.workspaceId.name).toBe("workspace_id");
    expect(dailyNotes.date.name).toBe("date");
    expect(dailyNotes.body.name).toBe("body");

    expect(todayFocusItems.workspaceId.name).toBe("workspace_id");
    expect(todayFocusItems.date.name).toBe("date");
    expect(todayFocusItems.areaId.name).toBe("area_id");
    expect(todayFocusItems.taskId.name).toBe("task_id");
    expect(todayFocusItems.position.name).toBe("position");
  });

  it("exposes workspace-first routine tables", () => {
    expect(routines.workspaceId.name).toBe("workspace_id");
    expect(routines.areaId.name).toBe("area_id");
    expect(routines.recurrence.name).toBe("recurrence");
    expect(routines.enabled.name).toBe("enabled");

    expect(routineInstances.routineId.name).toBe("routine_id");
    expect(routineInstances.workspaceId.name).toBe("workspace_id");
    expect(routineInstances.date.name).toBe("date");
    expect(routineInstances.status.name).toBe("status");
    expect(routineInstances.taskId.name).toBe("task_id");
  });

  it("exports shared today and routine contracts", () => {
    const note: DailyNote = {
      id: "11111111-1111-4111-8111-111111111111",
      workspaceId: "22222222-2222-4222-8222-222222222222",
      date: "2026-03-13",
      body: "# Top priorities\n- Ship Today\n",
      createdAt: new Date("2026-03-13T00:00:00.000Z"),
      updatedAt: new Date("2026-03-13T00:00:00.000Z"),
    };

    const focusItem: TodayFocusItem = {
      id: "33333333-3333-4333-8333-333333333333",
      workspaceId: note.workspaceId,
      date: note.date,
      title: "Finish Today foundation",
      notes: "Ship task 1 and 2",
      areaId: null,
      taskId: null,
      position: 0,
      completedAt: null,
      createdAt: new Date("2026-03-13T00:00:00.000Z"),
      updatedAt: new Date("2026-03-13T00:00:00.000Z"),
    };

    const routine: Routine = {
      id: "44444444-4444-4444-8444-444444444444",
      workspaceId: note.workspaceId,
      areaId: null,
      taskId: null,
      name: "Daily review",
      description: "Check priorities and inbox",
      recurrence: {
        frequency: "daily",
      },
      enabled: true,
      createdAt: new Date("2026-03-13T00:00:00.000Z"),
      updatedAt: new Date("2026-03-13T00:00:00.000Z"),
    };

    const routineInstance: RoutineInstance = {
      id: "55555555-5555-4555-8555-555555555555",
      routineId: routine.id,
      workspaceId: note.workspaceId,
      areaId: null,
      taskId: null,
      date: note.date,
      status: "pending",
      completedAt: null,
      createdAt: new Date("2026-03-13T00:00:00.000Z"),
      updatedAt: new Date("2026-03-13T00:00:00.000Z"),
    };

    const payload: TodayPayload = {
      date: note.date,
      note,
      focusItems: [focusItem],
      tasks: [],
      agentInbox: [],
      recentChats: [],
      pendingGates: [],
      dueRoutines: [routineInstance],
    };

    expect(upsertDailyNoteSchema.parse({
      date: note.date,
      body: note.body,
    })).toEqual({
      date: note.date,
      body: note.body,
    });

    expect(createTodayFocusItemSchema.parse({
      date: focusItem.date,
      title: focusItem.title,
      notes: focusItem.notes,
      position: focusItem.position,
    })).toMatchObject({
      date: focusItem.date,
      title: focusItem.title,
    });

    expect(createRoutineSchema.parse({
      name: routine.name,
      description: routine.description,
      recurrence: routine.recurrence,
      enabled: routine.enabled,
    })).toMatchObject({
      name: routine.name,
      enabled: true,
    });

    expect(payload.dueRoutines[0]?.status).toBe("pending");
  });
});
