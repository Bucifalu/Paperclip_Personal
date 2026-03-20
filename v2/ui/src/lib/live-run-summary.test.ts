// @vitest-environment node

import { describe, expect, it } from "vitest";
import type { TranscriptEntry } from "../adapters";
import { summarizeLiveRun } from "./live-run-summary";

describe("live run summary", () => {
  it("summarizes a running command-oriented run", () => {
    const transcript: TranscriptEntry[] = [
      { kind: "user", ts: "2026-03-12T19:00:00.000Z", text: "Repair the broken task pause flow." },
      {
        kind: "tool_call",
        ts: "2026-03-12T19:00:05.000Z",
        name: "command_execution",
        input: { command: "pnpm test -- server/src/__tests__/tasks-routes.test.ts" },
        toolUseId: "tool-1",
      },
    ];

    expect(summarizeLiveRun({ status: "running", transcript, hasOutput: true })).toEqual({
      intent: "Repair the broken task pause flow.",
      currentStep: "Running command: pnpm test -- server/src/__tests__/tasks-routes.test.ts",
      recentTools: ["Command execution"],
      outcome: null,
      failureReason: null,
    });
  });

  it("surfaces failures from result and stderr entries", () => {
    const transcript: TranscriptEntry[] = [
      { kind: "user", ts: "2026-03-12T19:00:00.000Z", text: "Run the migration." },
      { kind: "stderr", ts: "2026-03-12T19:00:03.000Z", text: "database is locked" },
      {
        kind: "result",
        ts: "2026-03-12T19:00:04.000Z",
        text: "",
        inputTokens: 0,
        outputTokens: 0,
        cachedTokens: 0,
        costUsd: 0,
        subtype: "error",
        isError: true,
        errors: ["Migration failed because the database is locked."],
      },
    ];

    expect(summarizeLiveRun({ status: "failed", transcript, hasOutput: true })).toEqual({
      intent: "Run the migration.",
      currentStep: "Run failed",
      recentTools: [],
      outcome: null,
      failureReason: "Migration failed because the database is locked.",
    });
  });

  it("captures recent tools and outcome for completed runs", () => {
    const transcript: TranscriptEntry[] = [
      { kind: "user", ts: "2026-03-12T19:00:00.000Z", text: "Create the release notes." },
      {
        kind: "tool_call",
        ts: "2026-03-12T19:00:01.000Z",
        name: "command_execution",
        input: { command: "git log --oneline" },
        toolUseId: "tool-1",
      },
      {
        kind: "tool_result",
        ts: "2026-03-12T19:00:02.000Z",
        toolUseId: "tool-1",
        content: "status: completed\n\nCollected 12 commits",
        isError: false,
      },
      {
        kind: "result",
        ts: "2026-03-12T19:00:05.000Z",
        text: "Drafted release notes for the last 12 commits.",
        inputTokens: 120,
        outputTokens: 340,
        cachedTokens: 0,
        costUsd: 0.02,
        subtype: "success",
        isError: false,
        errors: [],
      },
    ];

    expect(summarizeLiveRun({ status: "succeeded", transcript, hasOutput: true })).toEqual({
      intent: "Create the release notes.",
      currentStep: "Completed",
      recentTools: ["Command execution"],
      outcome: "Drafted release notes for the last 12 commits.",
      failureReason: null,
    });
  });
});
