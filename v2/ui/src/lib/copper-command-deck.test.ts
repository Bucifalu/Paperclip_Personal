// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  DESKTOP_LAYOUT,
  MOBILE_LAYOUT,
  MODULE_KINDS,
  ACCENT_STATES,
  COPPER_PALETTE,
  moduleKinds,
  accentStates,
  type ModuleKind,
  type AccentState,
} from "./copper-command-deck";

describe("copper command deck design tokens", () => {
  describe("layout", () => {
    it("desktop layout is asymmetric 68/32", () => {
      expect(DESKTOP_LAYOUT.primaryPercent).toBe(68);
      expect(DESKTOP_LAYOUT.secondaryPercent).toBe(32);
      expect(DESKTOP_LAYOUT.primaryPercent + DESKTOP_LAYOUT.secondaryPercent).toBe(100);
    });

    it("desktop layout defines two columns", () => {
      expect(DESKTOP_LAYOUT.columns).toBe(2);
    });

    it("mobile layout collapses to one priority column", () => {
      expect(MOBILE_LAYOUT.columns).toBe(1);
    });

    it("mobile layout defines priority-first stacking order", () => {
      expect(MOBILE_LAYOUT.stackOrder).toEqual([
        "hero-composer",
        "running-now",
        "today-focus",
        "routines",
        "pending-decisions",
        "agent-presence",
        "memory-cues",
        "context-strip",
      ]);
    });
  });

  describe("module grammar", () => {
    it("defines exactly three module classes", () => {
      expect(MODULE_KINDS).toHaveLength(3);
      expect(MODULE_KINDS).toEqual(["hero", "card", "micro"]);
    });

    it("moduleKinds returns a valid kind for known sections", () => {
      expect(moduleKinds("hero-composer")).toBe("hero");
      expect(moduleKinds("daily-note")).toBe("hero");
      expect(moduleKinds("running-now")).toBe("card");
      expect(moduleKinds("today-focus")).toBe("card");
      expect(moduleKinds("pending-decisions")).toBe("card");
      expect(moduleKinds("agent-presence")).toBe("micro");
      expect(moduleKinds("context-strip")).toBe("micro");
    });
  });

  describe("accent states", () => {
    it("distinguishes idle, hover, focus, and live", () => {
      expect(ACCENT_STATES).toEqual(["idle", "hover", "focus", "live"]);
    });

    it("accentStates returns border treatment per state", () => {
      const idle = accentStates("idle");
      const hover = accentStates("hover");
      const focus = accentStates("focus");
      const live = accentStates("live");

      expect(idle.borderColor).toBeDefined();
      expect(hover.borderColor).toBeDefined();
      expect(focus.borderColor).toBeDefined();
      expect(live.borderColor).toBeDefined();

      // idle should be the most subtle
      expect(idle.intensity).toBeLessThan(hover.intensity);
      expect(hover.intensity).toBeLessThan(focus.intensity);
      expect(focus.intensity).toBeLessThanOrEqual(live.intensity);
    });
  });

  describe("copper palette", () => {
    it("defines the core palette values", () => {
      expect(COPPER_PALETTE.background).toBe("#17181B");
      expect(COPPER_PALETTE.panelBase).toBe("#232428");
      expect(COPPER_PALETTE.raisedSurface).toBe("#2B2D31");
      expect(COPPER_PALETTE.smokedCopper).toBe("#A8633A");
      expect(COPPER_PALETTE.activeCopper).toBe("#C57A4A");
      expect(COPPER_PALETTE.champagne).toBe("#E2C3A6");
      expect(COPPER_PALETTE.primaryText).toBe("#F5EFE7");
    });
  });
});
