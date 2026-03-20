import { MessageSquarePlus, Plus, Sparkles } from "lucide-react";
import { TodayReactiveControl } from "./TodayReactiveControl";
import { TODAY_QUICK_ENTRY } from "@/lib/today-shell-chrome";

interface TodayHeroComposerProps {
  onCreateTask: () => void;
  onOpenChat: () => void;
  dateLabel: string;
}

export function TodayHeroComposer({
  onCreateTask,
  onOpenChat,
  dateLabel,
}: TodayHeroComposerProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: "color-mix(in oklab, var(--copper-text) 32%, transparent)" }}
          >
            Today
          </p>
          <h1
            className="mt-2 text-[1.85rem] font-semibold tracking-[-0.04em]"
            style={{ color: "var(--copper-text)" }}
          >
            Good morning
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "color-mix(in oklab, var(--copper-text) 44%, transparent)" }}
          >
            {dateLabel}
          </p>
        </div>

        <TodayReactiveControl
          type="button"
          chrome="pill"
          onClick={onCreateTask}
          className="shrink-0"
          aria-label="New task"
        >
          <Plus className="h-4 w-4" />
          <span>New task</span>
        </TodayReactiveControl>
      </div>

      <div className="today-quick-entry">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[1rem] border"
          style={{
            borderColor: "color-mix(in oklab, var(--copper-active) 24%, var(--copper-border-idle))",
            background: "color-mix(in oklab, var(--copper-active) 12%, transparent)",
            color: "var(--copper-active)",
          }}
        >
          <Sparkles className="h-4 w-4" />
        </div>

        <button
          type="button"
          onClick={onOpenChat}
          className="min-w-0 flex-1 bg-transparent text-left outline-none"
        >
          <span
            className="block truncate text-base font-medium"
            style={{ color: "color-mix(in oklab, var(--copper-text) 74%, transparent)" }}
          >
            {TODAY_QUICK_ENTRY.prompt}
          </span>
          <span
            className="mt-1 block text-xs"
            style={{ color: "color-mix(in oklab, var(--copper-text) 34%, transparent)" }}
          >
            Open chat, delegate a task, or continue a thread.
          </span>
        </button>

        <div className="flex items-center gap-2">
          <TodayReactiveControl
            type="button"
            onClick={onCreateTask}
            aria-label="Create task"
          >
            <Plus className="h-4 w-4" />
          </TodayReactiveControl>
          <TodayReactiveControl
            type="button"
            onClick={onOpenChat}
            aria-label="Open chat"
          >
            <MessageSquarePlus className="h-4 w-4" />
          </TodayReactiveControl>
        </div>
      </div>
    </section>
  );
}
