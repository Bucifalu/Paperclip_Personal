// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  DAILY_NOTE_STRUCTURE_HINT,
  applyDailyNoteMarkdownShortcut,
  ensureDailyNoteStructure,
  sanitizeDailyNoteMarkdown,
} from "./daily-note-markdown";

describe("daily note markdown helpers", () => {
  it("adds structure hints to an empty note", () => {
    expect(ensureDailyNoteStructure("")).toBe(DAILY_NOTE_STRUCTURE_HINT);
    expect(DAILY_NOTE_STRUCTURE_HINT).toContain("## Top priorities");
    expect(DAILY_NOTE_STRUCTURE_HINT).toContain("## Notes");
    expect(DAILY_NOTE_STRUCTURE_HINT).toContain("## Wins");
    expect(DAILY_NOTE_STRUCTURE_HINT).toContain("## Tomorrow");
  });

  it("sanitizes markdown sections before render", () => {
    const result = sanitizeDailyNoteMarkdown("## Notes\n<script>alert(1)</script>\nSafe line");

    expect(result).toContain("## Notes");
    expect(result).toContain("Safe line");
    expect(result).not.toContain("<script>");
    expect(result).not.toContain("alert(1)");
  });

  it("guards heading, bullet, and checklist shortcuts from duplicate prefixes", () => {
    expect(applyDailyNoteMarkdownShortcut("Top priorities", "heading")).toBe("## Top priorities");
    expect(applyDailyNoteMarkdownShortcut("## Top priorities", "heading")).toBe("## Top priorities");

    expect(applyDailyNoteMarkdownShortcut("Call planner", "bullet")).toBe("- Call planner");
    expect(applyDailyNoteMarkdownShortcut("- Call planner", "bullet")).toBe("- Call planner");

    expect(applyDailyNoteMarkdownShortcut("Review notes", "checklist")).toBe("- [ ] Review notes");
    expect(applyDailyNoteMarkdownShortcut("- [ ] Review notes", "checklist")).toBe("- [ ] Review notes");
  });
});
