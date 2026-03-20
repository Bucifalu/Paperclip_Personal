// @vitest-environment node

import { describe, expect, it } from "vitest";
import { applyCompanyPrefix } from "./company-routes";
import { queryKeys } from "./queryKeys";
import {
  DEFAULT_WORKSPACE_BOOTSTRAP_TASK_DESCRIPTION,
  DEFAULT_WORKSPACE_BOOTSTRAP_TASK_TITLE,
  DEFAULT_WORKSPACE_LEAD_NAME,
  legacyWorkspaceRedirects,
  workspaceAppPaths,
} from "./workspace-ux";

describe("workspace ux helpers", () => {
  it("defines canonical workspace routes and legacy redirects", () => {
    expect(workspaceAppPaths).toEqual({
      workspaces: "/workspaces",
      settings: "/workspace/settings",
      agentHierarchy: "/agent-hierarchy",
    });

    expect(legacyWorkspaceRedirects).toEqual({
      companies: "/workspaces",
      companySettings: "/workspace/settings",
      org: "/agent-hierarchy",
    });

    expect(applyCompanyPrefix("/workspaces", "PAP")).toBe("/PAP/workspaces");
    expect(applyCompanyPrefix("/workspace/settings", "PAP")).toBe("/PAP/workspace/settings");
    expect(applyCompanyPrefix("/agent-hierarchy", "PAP")).toBe("/PAP/agent-hierarchy");
    expect(applyCompanyPrefix("/tasks", "PAP")).toBe("/PAP/tasks");
    expect(applyCompanyPrefix("/areas", "PAP")).toBe("/PAP/areas");
  });

  it("exposes workspace query keys as compatibility aliases over company keys", () => {
    expect(queryKeys.workspaces.all).toBe(queryKeys.companies.all);
    expect(queryKeys.workspaces.stats).toBe(queryKeys.companies.stats);
    expect(queryKeys.workspaces.detail("workspace-1")).toEqual(queryKeys.companies.detail("workspace-1"));
  });

  it("uses workspace-first onboarding defaults without legacy company wording", () => {
    expect(DEFAULT_WORKSPACE_LEAD_NAME).toBe("Workspace Lead");
    expect(DEFAULT_WORKSPACE_BOOTSTRAP_TASK_TITLE).toBe("Create your Workspace Lead operating guide");
    expect(DEFAULT_WORKSPACE_BOOTSTRAP_TASK_DESCRIPTION).not.toMatch(/\bCEO\b/i);
    expect(DEFAULT_WORKSPACE_BOOTSTRAP_TASK_DESCRIPTION).not.toMatch(/\bcompany\b/i);
    expect(DEFAULT_WORKSPACE_BOOTSTRAP_TASK_DESCRIPTION).not.toMatch(/org chart/i);
  });
});
