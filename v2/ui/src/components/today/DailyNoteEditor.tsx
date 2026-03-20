import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { MarkdownBody } from "../MarkdownBody";
import {
  applyDailyNoteMarkdownShortcut,
  ensureDailyNoteStructure,
  sanitizeDailyNoteMarkdown,
  type DailyNoteShortcut,
} from "@/lib/daily-note-markdown";

interface DailyNoteEditorProps {
  value: string;
  onChange: (value: string) => void;
}

function replaceCurrentLine(
  markdown: string,
  selectionStart: number,
  selectionEnd: number,
  transform: (line: string) => string,
) {
  const beforeSelection = markdown.slice(0, selectionStart);
  const afterSelection = markdown.slice(selectionEnd);
  const lineStart = beforeSelection.lastIndexOf("\n") + 1;
  const nextNewline = markdown.indexOf("\n", selectionEnd);
  const lineEnd = nextNewline === -1 ? markdown.length : nextNewline;
  const line = markdown.slice(lineStart, lineEnd);
  return `${markdown.slice(0, lineStart)}${transform(line)}${markdown.slice(lineEnd)}`;
}

export function DailyNoteEditor({ value, onChange }: DailyNoteEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editorValue = useMemo(() => ensureDailyNoteStructure(value), [value]);
  const previewValue = useMemo(() => sanitizeDailyNoteMarkdown(editorValue), [editorValue]);

  function applyShortcut(shortcut: DailyNoteShortcut) {
    const textarea = textareaRef.current;
    if (!textarea) {
      onChange(`${editorValue}\n${applyDailyNoteMarkdownShortcut("", shortcut)}`.trim());
      return;
    }

    const next = replaceCurrentLine(
      editorValue,
      textarea.selectionStart,
      textarea.selectionEnd,
      (line) => applyDailyNoteMarkdownShortcut(line, shortcut),
    );
    onChange(next);
  }

  return (
    <div className="today-note-editor rounded-[1.35rem]">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className={mode === "edit" ? "today-note-tab-active" : "today-note-tab"} onClick={() => setMode("edit")}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" className={mode === "preview" ? "today-note-tab-active" : "today-note-tab"} onClick={() => setMode("preview")}>
            Preview
          </Button>
        </div>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" className="today-note-tab" onClick={() => applyShortcut("heading")}>H2</Button>
          <Button size="sm" variant="ghost" className="today-note-tab" onClick={() => applyShortcut("bullet")}>Bullet</Button>
          <Button size="sm" variant="ghost" className="today-note-tab" onClick={() => applyShortcut("checklist")}>Checklist</Button>
        </div>
      </div>
      {mode === "edit" ? (
        <textarea
          ref={textareaRef}
          value={editorValue}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-56 w-full resize-y bg-transparent px-4 py-4 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
          placeholder="Jot down quick thoughts, links, or fleeting ideas..."
        />
      ) : (
        <div className="min-h-56 px-4 py-4">
          <MarkdownBody className="text-sm">{previewValue}</MarkdownBody>
        </div>
      )}
    </div>
  );
}
