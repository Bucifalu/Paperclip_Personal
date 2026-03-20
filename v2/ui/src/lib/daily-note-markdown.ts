export const DAILY_NOTE_STRUCTURE_HINT = [
  "## Top priorities",
  "",
  "- ",
  "",
  "## Notes",
  "",
  "## Wins",
  "",
  "## Tomorrow",
  "",
].join("\n");

export type DailyNoteShortcut = "heading" | "bullet" | "checklist";

const SCRIPT_TAG_PATTERN = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;

export function ensureDailyNoteStructure(markdown: string) {
  return markdown.trim().length > 0 ? markdown : DAILY_NOTE_STRUCTURE_HINT;
}

export function sanitizeDailyNoteMarkdown(markdown: string) {
  return markdown.replace(SCRIPT_TAG_PATTERN, "").trim();
}

export function applyDailyNoteMarkdownShortcut(line: string, shortcut: DailyNoteShortcut) {
  const trimmed = line.trimStart();
  if (shortcut === "heading") {
    return /^#{1,6}\s/.test(trimmed) ? line : `## ${trimmed || "Heading"}`;
  }
  if (shortcut === "bullet") {
    return /^[-*+]\s/.test(trimmed) ? line : `- ${trimmed || ""}`.trimEnd();
  }
  return /^-\s\[( |x)\]\s/.test(trimmed) ? line : `- [ ] ${trimmed || ""}`.trimEnd();
}
