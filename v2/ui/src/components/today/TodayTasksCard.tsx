import type { TodayTaskSummary } from "@paperclipai/shared";
import { getTodayEmptyState } from "@/lib/today-layout";
import { TodayLiveTaskCard } from "./TodayLiveTaskCard";

export function TodayTasksCard({ tasks }: { tasks: TodayTaskSummary[] }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.22em]"
          style={{ color: "color-mix(in oklab, var(--copper-text) 40%, transparent)" }}
        >
          Active agents
        </p>
        <span className="text-xs font-medium" style={{ color: "var(--copper-active)" }}>
          {tasks.length} total
        </span>
      </div>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <p
            className="today-empty-row rounded-[1.2rem] px-4 py-4 text-sm"
            style={{
              color: "color-mix(in oklab, var(--copper-text) 56%, transparent)",
            }}
          >
            {getTodayEmptyState("today-tasks")}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {tasks.map((task) => <TodayLiveTaskCard key={task.id} task={task} />)}
          </div>
        )}
      </div>
    </section>
  );
}
