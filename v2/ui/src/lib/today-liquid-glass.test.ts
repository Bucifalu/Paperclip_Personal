// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  APPROVED_HERO_ACTIONS,
  HIDDEN_HERO_UTILITIES,
  SECONDARY_RAIL_STATES,
  resolveSecondaryRailProfile,
} from "./today-liquid-glass";

describe("today liquid glass state model", () => {
  it("keeps only the approved hero actions", () => {
    expect(APPROVED_HERO_ACTIONS).toEqual(["create-task", "open-chat"]);
  });

  it("hides voice and upload utilities in this wave", () => {
    expect(HIDDEN_HERO_UTILITIES).toEqual(["voice", "upload"]);
  });

  it("defines rest, hover, and focus states for the secondary rail", () => {
    expect(SECONDARY_RAIL_STATES).toEqual(["rest", "hover", "focus"]);
  });

  it("never uses pulse treatment for the secondary rail", () => {
    for (const state of SECONDARY_RAIL_STATES) {
      expect(resolveSecondaryRailProfile(state).usesPulse).toBe(false);
    }
  });

  it("wakes the rail up on hover and focus by increasing clarity and edge light", () => {
    const rest = resolveSecondaryRailProfile("rest");
    const hover = resolveSecondaryRailProfile("hover");
    const focus = resolveSecondaryRailProfile("focus");

    expect(rest.clarity).toBeLessThan(hover.clarity);
    expect(hover.clarity).toBeLessThanOrEqual(focus.clarity);
    expect(rest.edgeLight).toBeLessThan(hover.edgeLight);
    expect(hover.edgeLight).toBeLessThanOrEqual(focus.edgeLight);
  });
});
