import { useMemo, useState } from "react";
import type { TodayFocusItem } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { getTodayEmptyState, sortFocusItems } from "@/lib/today-layout";

interface FocusListCardProps {
  items: TodayFocusItem[];
  date: string;
  saving?: boolean;
  onCreate: (title: string) => void;
  onToggleComplete: (item: TodayFocusItem) => void;
  onDelete: (item: TodayFocusItem) => void;
}

export function FocusListCard({
  items,
  date,
  saving = false,
  onCreate,
  onToggleComplete,
  onDelete,
}: FocusListCardProps) {
  const [draft, setDraft] = useState("");
  const sortedItems = useMemo(() => sortFocusItems(items), [items]);

  return (
    <section className="space-y-4">
      <h2 className="px-1 text-lg font-medium tracking-[-0.02em]" style={{ color: "var(--copper-text)" }}>
        Top priorities
      </h2>
      <div className="mt-4 flex gap-2">
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a focus item"
          className="today-minimal-input flex-1 rounded-[1rem] px-4 py-3 text-sm outline-none placeholder:text-muted-foreground/70"
          style={{
            color: "var(--copper-text)",
          }}
        />
        <Button
          size="sm"
          disabled={saving || draft.trim().length === 0}
          className="today-note-save h-12 rounded-[1rem] px-4 text-sm font-medium"
          onClick={() => {
            onCreate(draft.trim());
            setDraft("");
          }}
        >
          Add
        </Button>
      </div>
      <div className="mt-4 space-y-2">
        {sortedItems.length === 0 ? (
          <p
            className="today-empty-row rounded-xl px-4 py-4 text-sm"
            style={{
              color: "color-mix(in oklab, var(--copper-text) 56%, transparent)",
            }}
          >
            {getTodayEmptyState("focus")}
          </p>
        ) : (
          sortedItems.map((item) => (
            <div
              key={item.id}
              className="today-priority-row flex items-center gap-3 rounded-[1rem] px-4 py-3"
            >
              <button
                type="button"
                onClick={() => onToggleComplete(item)}
                className={`h-4 w-4 rounded-full border ${
                  item.completedAt ? "border-emerald-500 bg-emerald-500" : ""
                }`}
                style={item.completedAt ? undefined : { borderColor: "var(--copper-border-hover)" }}
                aria-label={item.completedAt ? "Mark focus item open" : "Mark focus item done"}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm ${item.completedAt ? "line-through" : ""}`}
                  style={{
                    color: item.completedAt
                      ? "color-mix(in oklab, var(--copper-text) 46%, transparent)"
                      : "var(--copper-text)",
                  }}
                >
                  {item.title}
                </p>
                {item.notes && (
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "color-mix(in oklab, var(--copper-text) 58%, transparent)" }}
                  >
                    {item.notes}
                  </p>
                )}
              </div>
              <span
                className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{
                  color: item.completedAt
                    ? "color-mix(in oklab, var(--copper-text) 40%, transparent)"
                    : "var(--copper-active)",
                  background: item.completedAt
                    ? "color-mix(in oklab, white 3%, transparent)"
                    : "color-mix(in oklab, var(--copper-active) 10%, transparent)",
                }}
              >
                {item.taskId ? "Task" : "Focus"}
              </span>
              <button
                type="button"
                onClick={() => onDelete(item)}
                className="text-[11px] transition-colors hover:text-foreground"
                style={{ color: "color-mix(in oklab, var(--copper-text) 34%, transparent)" }}
              >
                Clear
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
