// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  resolveMotionProfile,
  EVENT_STATES,
  MOTION_LEVELS,
  type EventState,
  type MotionLevel,
} from "./today-motion";

describe("today motion system", () => {
  describe("motion levels", () => {
    it("defines three motion levels: none, subtle, peak", () => {
      expect(MOTION_LEVELS).toEqual(["none", "subtle", "peak"]);
    });
  });

  describe("event states", () => {
    it("defines the allowed event states", () => {
      expect(EVENT_STATES).toContain("idle");
      expect(EVENT_STATES).toContain("listening");
      expect(EVENT_STATES).toContain("thinking");
      expect(EVENT_STATES).toContain("uploading");
      expect(EVENT_STATES).toContain("running");
      expect(EVENT_STATES).toContain("complete");
    });
  });

  describe("resolveMotionProfile", () => {
    it("maps prefers-reduced-motion to none for all states", () => {
      for (const state of EVENT_STATES) {
        const profile = resolveMotionProfile(state as EventState, true);
        expect(profile.level).toBe("none");
        expect(profile.className).toBe("");
      }
    });

    it("idle surfaces never receive peak treatment", () => {
      const profile = resolveMotionProfile("idle", false);
      expect(profile.level).not.toBe("peak");
    });

    it("idle resolves to subtle", () => {
      const profile = resolveMotionProfile("idle", false);
      expect(profile.level).toBe("subtle");
    });

    it("listening resolves to peak", () => {
      const profile = resolveMotionProfile("listening", false);
      expect(profile.level).toBe("peak");
    });

    it("thinking resolves to subtle", () => {
      const profile = resolveMotionProfile("thinking", false);
      expect(profile.level).toBe("subtle");
    });

    it("uploading resolves to peak", () => {
      const profile = resolveMotionProfile("uploading", false);
      expect(profile.level).toBe("peak");
    });

    it("running resolves to subtle", () => {
      const profile = resolveMotionProfile("running", false);
      expect(profile.level).toBe("subtle");
    });

    it("complete resolves to peak", () => {
      const profile = resolveMotionProfile("complete", false);
      expect(profile.level).toBe("peak");
    });

    it("returns a CSS class name for non-reduced states", () => {
      const profile = resolveMotionProfile("listening", false);
      expect(profile.className).toBeTruthy();
      expect(typeof profile.className).toBe("string");
    });
  });
});
