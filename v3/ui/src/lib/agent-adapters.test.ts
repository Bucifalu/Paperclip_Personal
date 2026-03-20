import { describe, expect, it } from "vitest";
import { defaultCreateValues } from "@/components/agent-config-defaults";
import { canCreateAgentWithEnvironmentResult, DEFAULT_CREATE_ADAPTER_TYPE } from "./agent-adapters";

describe("agent adapter defaults", () => {
  it("defaults new V3 agents to the Codex local adapter", () => {
    expect(DEFAULT_CREATE_ADAPTER_TYPE).toBe("codex_local");
    expect(defaultCreateValues.adapterType).toBe("codex_local");
  });

  it("blocks agent creation when the adapter environment test fails", () => {
    expect(canCreateAgentWithEnvironmentResult(null)).toBe(true);
    expect(
      canCreateAgentWithEnvironmentResult({
        adapterType: "codex_local",
        status: "pass",
        checks: [],
        testedAt: "2026-03-15T09:00:00.000Z",
      }),
    ).toBe(true);
    expect(
      canCreateAgentWithEnvironmentResult({
        adapterType: "claude_local",
        status: "fail",
        checks: [],
        testedAt: "2026-03-15T09:00:00.000Z",
      }),
    ).toBe(false);
  });
});
