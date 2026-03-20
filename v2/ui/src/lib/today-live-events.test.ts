// @vitest-environment node

import { describe, expect, it } from "vitest";
import { resolveLiveEventProfile } from "./today-motion";

describe("today live event profiles", () => {
  it("keeps live states subtle by default", () => {
    expect(resolveLiveEventProfile("hero-composer", "thinking", false).level).toBe("subtle");
    expect(resolveLiveEventProfile("today-tasks", "running", false).level).toBe("subtle");
    expect(resolveLiveEventProfile("agent-presence", "running", false).level).toBe("subtle");
    expect(resolveLiveEventProfile("agent-presence", "running", false).className).toBe("");
  });

  it("allows only listening, uploading, and complete to reach peak", () => {
    expect(resolveLiveEventProfile("hero-composer", "listening", false).level).toBe("peak");
    expect(resolveLiveEventProfile("hero-composer", "uploading", false).level).toBe("peak");
    expect(resolveLiveEventProfile("hero-composer", "complete", false).level).toBe("peak");
    expect(resolveLiveEventProfile("hero-composer", "running", false).level).not.toBe("peak");
    expect(resolveLiveEventProfile("hero-composer", "thinking", false).level).not.toBe("peak");
  });

  it("does not allow non-live modules to request cinematic motion", () => {
    expect(resolveLiveEventProfile("recent-chats", "listening", false).level).not.toBe("peak");
    expect(resolveLiveEventProfile("daily-note", "uploading", false).level).not.toBe("peak");
    expect(resolveLiveEventProfile("due-routines", "complete", false).level).not.toBe("peak");
  });

  it("collapses to none when reduced motion is requested", () => {
    expect(resolveLiveEventProfile("hero-composer", "listening", true)).toEqual({
      level: "none",
      className: "",
    });
  });
});
