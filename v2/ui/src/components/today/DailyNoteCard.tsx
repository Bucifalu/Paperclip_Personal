import { useEffect, useState } from "react";
import type { DailyNote } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { DailyNoteEditor } from "./DailyNoteEditor";
import { ensureDailyNoteStructure } from "@/lib/daily-note-markdown";
import { TodayModuleFrame } from "./TodayModuleFrame";
import { getTodayModuleKind } from "@/lib/today-module-map";

interface DailyNoteCardProps {
  note: DailyNote | null;
  date: string;
  saving?: boolean;
  onSave: (body: string) => void;
}

export function DailyNoteCard({ note, date, saving = false, onSave }: DailyNoteCardProps) {
  const [body, setBody] = useState(note?.body ?? ensureDailyNoteStructure(""));

  useEffect(() => {
    setBody(note?.body ?? ensureDailyNoteStructure(""));
  }, [note?.body, date]);

  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className="text-lg font-medium tracking-[-0.02em]"
            style={{ color: "var(--copper-text)" }}
          >
            Daily note
          </p>
          <p
            className="mt-1 text-xs"
            style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
          >
            Quiet context, links, and loose thinking for {date}.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => onSave(body)}
          disabled={saving}
          className="today-note-save h-8 rounded-full px-3 text-xs font-medium"
        >
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
      <TodayModuleFrame kind={getTodayModuleKind("daily-note")} className="today-note-frame min-h-[220px]">
        <DailyNoteEditor value={body} onChange={setBody} />
      </TodayModuleFrame>
    </section>
  );
}
