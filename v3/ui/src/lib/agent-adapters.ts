import type { AdapterEnvironmentTestResult, AgentAdapterType } from "@paperclipai/shared";

export const DEFAULT_CREATE_ADAPTER_TYPE: AgentAdapterType = "codex_local";

export const LOCAL_ADAPTER_TYPES = new Set<AgentAdapterType>([
  "claude_local",
  "codex_local",
  "gemini_local",
  "opencode_local",
  "cursor",
]);

export function isLocalAdapterType(adapterType: string): adapterType is AgentAdapterType {
  return LOCAL_ADAPTER_TYPES.has(adapterType as AgentAdapterType);
}

export function canCreateAgentWithEnvironmentResult(
  result: AdapterEnvironmentTestResult | null,
): boolean {
  return result?.status !== "fail";
}
