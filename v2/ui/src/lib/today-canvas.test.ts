// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  DESKTOP_PRIMARY_MODULES,
  DESKTOP_SECONDARY_MODULES,
  MOBILE_MODULE_ORDER,
  getModulePlacement,
} from "./today-canvas";

describe("today canvas layout", () => {
  describe("desktop stitch composition", () => {
    it("primary column contains the compact canvas sections", () => {
      expect(DESKTOP_PRIMARY_MODULES).toEqual([
        "today-header",
        "quick-entry",
        "active-agents",
        "daily-note",
        "top-priorities",
      ]);
    });

    it("secondary column contains the narrow support rail sections", () => {
      expect(DESKTOP_SECONDARY_MODULES).toEqual([
        "recent-updates",
        "recent-chats",
        "due-routines",
      ]);
    });

    it("quick-entry is placed in the primary column", () => {
      expect(getModulePlacement("quick-entry")).toBe("primary");
    });

    it("recent-updates is placed in the secondary column", () => {
      expect(getModulePlacement("recent-updates")).toBe("secondary");
    });
  });

  describe("mobile priority-first stacking", () => {
    it("today-header is first in mobile order", () => {
      expect(MOBILE_MODULE_ORDER[0]).toBe("today-header");
    });

    it("mobile order includes all modules from both columns", () => {
      const allDesktop = [...DESKTOP_PRIMARY_MODULES, ...DESKTOP_SECONDARY_MODULES];
      for (const mod of allDesktop) {
        expect(MOBILE_MODULE_ORDER).toContain(mod);
      }
    });

    it("mobile collapses to a single priority-first ordering", () => {
      expect(MOBILE_MODULE_ORDER).toEqual([
        "today-header",
        "quick-entry",
        "active-agents",
        "daily-note",
        "top-priorities",
        "recent-updates",
        "recent-chats",
        "due-routines",
      ]);
    });
  });

  describe("getModulePlacement", () => {
    it("returns primary for primary modules", () => {
      expect(getModulePlacement("daily-note")).toBe("primary");
      expect(getModulePlacement("top-priorities")).toBe("primary");
    });

    it("returns secondary for secondary modules", () => {
      expect(getModulePlacement("recent-updates")).toBe("secondary");
      expect(getModulePlacement("recent-chats")).toBe("secondary");
    });

    it("returns primary as default for unknown modules", () => {
      expect(getModulePlacement("unknown-thing")).toBe("primary");
    });
  });
});
