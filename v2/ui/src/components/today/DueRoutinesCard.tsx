import type { TodayRoutineInstance } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router";
import { getRoutineInstanceUiState, sortRoutineInstancesForDate } from "@/lib/routine-instance-view";
import { TodayModuleFrame } from "./TodayModuleFrame";
import { getTodayModuleKind } from "@/lib/today-module-map";

export function DueRoutinesCard({
  routines,
  onComplete,
}: {
  routines: TodayRoutineInstance[];
  onComplete?: (routine: TodayRoutineInstance) => void;
}) {
  const sorted = sortRoutineInstancesForDate(routines);

  return (
    <section className="space-y-4">
      <h2
        className="px-1 text-[11px] font-bold uppercase tracking-[0.22em]"
        style={{ color: "color-mix(in oklab, var(--copper-text) 38%, transparent)" }}
      >
        Due routines
      </h2>

      <TodayModuleFrame kind={getTodayModuleKind("due-routines")} className="space-y-2">
        {sorted.length === 0 ? (
          <p className="px-1 text-sm" style={{ color: "color-mix(in oklab, var(--copper-text) 44%, transparent)" }}>
            No routines due today.
          </p>
        ) : (
          sorted.map((routine) => {
            const state = getRoutineInstanceUiState(routine.status);

            return (
              <div key={routine.id} className="today-context-link flex items-center gap-3 rounded-[1rem] px-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" style={{ color: "var(--copper-text)" }}>
                    {routine.routine?.name ?? "Routine"}
                  </p>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
                  >
                    {state.label}
                  </p>
                </div>

                {routine.taskId ? (
                  <Button asChild size="sm" variant="ghost" className="today-note-save h-8 rounded-[0.85rem] px-3 text-[11px]">
                    <Link to={`/tasks/${routine.taskId}`}>Open</Link>
                  </Button>
                ) : null}

                {onComplete && routine.status !== "done" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onComplete(routine)}
                    className="today-primary-pill h-8 rounded-[0.85rem] px-3 text-[11px]"
                  >
                    Done
                  </Button>
                ) : null}
              </div>
            );
          })
        )}
      </TodayModuleFrame>
    </section>
  );
}
