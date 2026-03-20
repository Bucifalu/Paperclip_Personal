import { describe, expect, it } from "vitest";
import {
  leaderOutputSchema,
  parseLeaderOutput,
  safeParseLeaderOutput,
} from "../validators/leader-output.js";

describe("leaderOutputSchema", () => {
  it("accepts valid leader output for delegate action", () => {
    const result = leaderOutputSchema.parse({
      action: "delegate",
      user_response: "I am routing this to the research specialist.",
      reasoning: "This needs focused research execution.",
      requires_review: false,
      effects: {
        delegation: {
          agent: "research",
          goal: "Compare three competitor positioning strategies",
          expected_artifact_type: "report",
          project_ref: "active",
          task_ref: "current",
        },
      },
    });

    if (result.action !== "delegate") {
      throw new Error("expected delegate action");
    }

    expect(result.action).toBe("delegate");
    expect(result.effects.delegation.agent).toBe("research");
  });

  it("rejects leader output with mismatched effects", () => {
    const result = leaderOutputSchema.safeParse({
      action: "delegate",
      user_response: "I will route this work.",
      reasoning: "This needs specialist execution.",
      requires_review: false,
      effects: {
        task: {
          mode: "create",
          project_ref: "active",
          title: "Define Leader output schema",
        },
      },
    });

    expect(result.success).toBe(false);
  });

  it("returns a safe fallback when parsing fails", () => {
    const parsed = safeParseLeaderOutput({
      action: "save_memory",
      user_response: "I saved this.",
      reasoning: "This should stay reusable.",
      requires_review: false,
      effects: {},
    });

    if (parsed.success) {
      throw new Error("expected invalid leader output");
    }

    expect(parsed.success).toBe(false);
    expect(parsed.fallback.action).toBe("direct_answer");
    expect(parsed.fallback.requires_review).toBe(false);
  });

  it("parses a valid direct answer through the helper", () => {
    const parsed = parseLeaderOutput({
      action: "direct_answer",
      user_response: "This can be answered directly.",
      reasoning: "Current context is enough.",
      requires_review: false,
      effects: {},
    });

    expect(parsed.action).toBe("direct_answer");
    expect(parsed.effects).toEqual({});
  });
});
