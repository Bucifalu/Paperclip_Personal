// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  MICRO_ONLY_SECTIONS,
  TODAY_MODULE_SECTIONS,
  getTodayModuleKind,
  isLiveCapableModule,
} from "./today-module-map";

describe("today module map", () => {
  it("maps each Today section to exactly one module class", () => {
    expect(TODAY_MODULE_SECTIONS["hero-composer"]).toBe("hero");
    expect(TODAY_MODULE_SECTIONS["daily-note"]).toBe("hero");
    expect(TODAY_MODULE_SECTIONS["today-focus"]).toBe("card");
    expect(TODAY_MODULE_SECTIONS["today-tasks"]).toBe("card");
    expect(TODAY_MODULE_SECTIONS["due-routines"]).toBe("card");
    expect(TODAY_MODULE_SECTIONS["agent-inbox"]).toBe("card");
    expect(TODAY_MODULE_SECTIONS["recent-chats"]).toBe("card");
    expect(TODAY_MODULE_SECTIONS["agent-presence"]).toBe("micro");
    expect(TODAY_MODULE_SECTIONS["context-strip"]).toBe("micro");
  });

  it("never downgrades the hero surfaces to micro", () => {
    expect(getTodayModuleKind("hero-composer")).not.toBe("micro");
    expect(getTodayModuleKind("daily-note")).not.toBe("micro");
  });

  it("keeps context summaries in micro", () => {
    expect(MICRO_ONLY_SECTIONS).toEqual(["agent-presence", "context-strip"]);
    expect(getTodayModuleKind("agent-presence")).toBe("micro");
    expect(getTodayModuleKind("context-strip")).toBe("micro");
  });

  it("treats running-now as a standard card", () => {
    expect(getTodayModuleKind("running-now")).toBe("card");
  });

  it("only marks live-capable modules as live capable", () => {
    expect(isLiveCapableModule("running-now")).toBe(true);
    expect(isLiveCapableModule("hero-composer")).toBe(false);
    expect(isLiveCapableModule("recent-chats")).toBe(false);
  });

  it("falls back to card for unknown sections", () => {
    expect(getTodayModuleKind("unknown-section")).toBe("card");
  });
});
