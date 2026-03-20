// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  buildCommandSearchEventInit,
  isApplePlatform,
  resolveCommandSearchShortcutLabel,
} from "./command-shortcut";

describe("command shortcut helpers", () => {
  it("detects Apple platforms", () => {
    expect(isApplePlatform("MacIntel")).toBe(true);
    expect(isApplePlatform("iPhone")).toBe(true);
    expect(isApplePlatform("Win32")).toBe(false);
  });

  it("uses platform-specific labels", () => {
    expect(resolveCommandSearchShortcutLabel("MacIntel")).toBe("⌘K");
    expect(resolveCommandSearchShortcutLabel("Win32")).toBe("Ctrl K");
  });

  it("builds a matching keyboard event payload", () => {
    expect(buildCommandSearchEventInit("MacIntel")).toEqual({
      key: "k",
      metaKey: true,
      ctrlKey: false,
    });
    expect(buildCommandSearchEventInit("Win32")).toEqual({
      key: "k",
      metaKey: false,
      ctrlKey: true,
    });
  });
});
