// @vitest-environment jsdom

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LeaderOutput } from "@paperclipai/shared";
import { LeaderThread } from "./LeaderThread";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

describe("LeaderThread", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    document.body.innerHTML = "";
    document.documentElement.className = "";
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    document.body.innerHTML = "";
  });

  it("sends a message to the Leader and renders both response and decision log entry", async () => {
    const sendMessage = vi.fn<
      (input: { message: string }) => Promise<LeaderOutput>
    >().mockResolvedValue({
      action: "delegate",
      user_response: "I am routing this to the research specialist.",
      reasoning: "Focused research execution is needed.",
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

    await act(async () => {
      root.render(<LeaderThread sendMessage={sendMessage} />);
    });

    const textarea = container.querySelector("textarea");
    if (!(textarea instanceof HTMLTextAreaElement)) {
      throw new Error("expected textarea");
    }

    await act(async () => {
      const valueSetter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      valueSetter?.call(
        textarea,
        "Research three Notion competitors and compare their positioning.",
      );
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const submitButton = container.querySelector('button[type="submit"]');
    if (!(submitButton instanceof HTMLButtonElement)) {
      throw new Error("expected submit button");
    }

    await act(async () => {
      submitButton.click();
    });

    expect(sendMessage).toHaveBeenCalledWith({
      message: "Research three Notion competitors and compare their positioning.",
    });
    expect(container.textContent).toContain("I am routing this to the research specialist.");
    expect(container.textContent).toContain("delegate");
    expect(container.textContent).toContain("Focused research execution is needed.");
  });
});
