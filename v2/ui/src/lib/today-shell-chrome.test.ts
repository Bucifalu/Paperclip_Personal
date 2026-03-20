// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  HIDDEN_TODAY_SURFACES,
  TODAY_QUICK_ENTRY,
  isTodayShellRoute,
  resolveTodayShellChrome,
} from "./today-shell-chrome";

describe("today shell chrome", () => {
  it("treats /today as a special stitch shell route", () => {
    expect(isTodayShellRoute("/today")).toBe(true);
    expect(isTodayShellRoute("/PC/today")).toBe(true);
    expect(isTodayShellRoute("/inbox")).toBe(true);
    expect(isTodayShellRoute("/tasks")).toBe(true);
  });

  it("uses the shared Paperclip sidebar and breadcrumb bar on the today route", () => {
    expect(resolveTodayShellChrome("/today")).toEqual({
      variant: "default",
      showSidebarArea: true,
      showCompanyRail: false,
      showBreadcrumbBar: true,
      useCanvasShell: true,
    });
  });

  it("uses the same shared sidebar shell on inbox", () => {
    expect(resolveTodayShellChrome("/inbox")).toEqual({
      variant: "default",
      showSidebarArea: true,
      showCompanyRail: false,
      showBreadcrumbBar: true,
      useCanvasShell: true,
    });
  });

  it("uses the same shared sidebar shell on tasks", () => {
    expect(resolveTodayShellChrome("/tasks")).toEqual({
      variant: "default",
      showSidebarArea: true,
      showCompanyRail: false,
      showBreadcrumbBar: true,
      useCanvasShell: true,
    });
  });

  it("defines the quick-entry prompt and exposed actions", () => {
    expect(TODAY_QUICK_ENTRY.prompt).toBe("Talk to an agent...");
    expect(TODAY_QUICK_ENTRY.utilityActions).toEqual(["create-task", "open-chat"]);
    expect(TODAY_QUICK_ENTRY.primaryAction).toBe("new-task");
  });

  it("keeps voice and upload surfaces hidden in this pass", () => {
    expect(HIDDEN_TODAY_SURFACES).toEqual(["voice", "upload"]);
  });
});
