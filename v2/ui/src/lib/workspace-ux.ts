export const workspaceRouteSegments = {
  workspaces: "workspaces",
  settings: "workspace/settings",
  agentHierarchy: "agent-hierarchy",
} as const;

export const legacyWorkspaceRouteSegments = {
  companies: "companies",
  companySettings: "company/settings",
  org: "org",
} as const;

export const workspaceAppPaths = {
  workspaces: "/workspaces",
  settings: "/workspace/settings",
  agentHierarchy: "/agent-hierarchy",
} as const;

export const legacyWorkspaceRedirects = {
  companies: workspaceAppPaths.workspaces,
  companySettings: workspaceAppPaths.settings,
  org: workspaceAppPaths.agentHierarchy,
} as const;

export const DEFAULT_WORKSPACE_LEAD_NAME = "Workspace Lead";
export const DEFAULT_WORKSPACE_BOOTSTRAP_TASK_TITLE = "Create your Workspace Lead operating guide";
export const DEFAULT_WORKSPACE_BOOTSTRAP_TASK_DESCRIPTION = `Create a concise operating guide for the Workspace Lead agent. Cover how to review areas, prioritize projects and tasks, delegate work to specialist agents, and flag anything that needs owner approval.

Then define the next specialist agent you would add and the first tasks they should take on.`;

const WORKSPACE_ROLE_LABEL_OVERRIDES: Record<string, string> = {
  ceo: DEFAULT_WORKSPACE_LEAD_NAME,
};

export function getWorkspaceRoleLabel(role: string, roleLabels?: Record<string, string>): string {
  return WORKSPACE_ROLE_LABEL_OVERRIDES[role] ?? roleLabels?.[role] ?? role;
}
