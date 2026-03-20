// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  DEFAULT_QUICK_ENTRY_NOTICE,
  buildQuickEntrySupportingNotice,
  QUICK_ENTRY_TYPING_CONFIG,
  QUICK_ENTRY_STATES,
  resolveQuickEntryTypingFrame,
  resolveQuickEntryVisualState,
} from "./today-quick-entry";

describe("today quick entry state", () => {
  it("supports idle, hover, focus, and sending", () => {
    expect(QUICK_ENTRY_STATES).toEqual(["idle", "hover", "focus", "sending"]);
  });

  it("expands downward when the composer is focused", () => {
    const idle = resolveQuickEntryVisualState("idle");
    const focus = resolveQuickEntryVisualState("focus");

    expect(focus.expanded).toBe(true);
    expect(focus.minHeightRem).toBeGreaterThan(idle.minHeightRem);
    expect(focus.minHeightRem).toBeGreaterThan(5);
    expect(focus.minHeightRem).toBeLessThan(6.5);
    expect(focus.widthPercent).toBe(100);
    expect(idle.widthPercent).toBe(100);
  });

  it("keeps sending state expanded and enables the animated copper edge", () => {
    const sending = resolveQuickEntryVisualState("sending");
    expect(sending.expanded).toBe(true);
    expect(sending.animatedEdge).toBe(true);
    expect(sending.accent).toBe("var(--copper-active)");
  });

  it("keeps idle and hover states static", () => {
    const idle = resolveQuickEntryVisualState("idle");
    const hover = resolveQuickEntryVisualState("hover");

    expect(resolveQuickEntryVisualState("idle").animatedEdge).toBe(false);
    expect(resolveQuickEntryVisualState("hover").animatedEdge).toBe(false);
    expect(hover.expanded).toBe(false);
    expect(hover.minHeightRem).toBe(idle.minHeightRem);
    expect(hover.widthPercent).toBe(idle.widthPercent);
  });

  it("uses the requested default supporting notice for agent and file actions", () => {
    expect(
      buildQuickEntrySupportingNotice({
        attachmentCount: 0,
        selectedAgentName: null,
      }),
    ).toBe(`${DEFAULT_QUICK_ENTRY_NOTICE}  ·  Enter sends`);
  });

  it("keeps attachments and agent selection visible in the supporting notice", () => {
    expect(
      buildQuickEntrySupportingNotice({
        attachmentCount: 2,
        selectedAgentName: "Astra",
      }),
    ).toBe("Agent: Astra  ·  2 attachments  ·  Enter sends");
  });

  it("reveals the prompt one character at a time after a short initial delay", () => {
    expect(resolveQuickEntryTypingFrame("Talk", 0)).toEqual({
      text: "",
      isComplete: false,
      showCursor: true,
    });

    expect(resolveQuickEntryTypingFrame("Talk", QUICK_ENTRY_TYPING_CONFIG.initialDelayMs)).toEqual({
      text: "T",
      isComplete: false,
      showCursor: true,
    });

    expect(
      resolveQuickEntryTypingFrame(
        "Talk",
        QUICK_ENTRY_TYPING_CONFIG.initialDelayMs + QUICK_ENTRY_TYPING_CONFIG.charIntervalMs * 2,
      ),
    ).toEqual({
      text: "Tal",
      isComplete: false,
      showCursor: true,
    });
  });

  it("keeps the full prompt visible and the cursor active once typing completes", () => {
    const completed = resolveQuickEntryTypingFrame(
      "Talk",
      QUICK_ENTRY_TYPING_CONFIG.initialDelayMs + QUICK_ENTRY_TYPING_CONFIG.charIntervalMs * 8,
    );

    expect(completed).toEqual({
      text: "Talk",
      isComplete: true,
      showCursor: true,
    });
  });
});
