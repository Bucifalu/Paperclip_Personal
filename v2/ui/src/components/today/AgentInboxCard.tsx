import type { TodayAgentInboxItem } from "@paperclipai/shared";
import { AlertCircle, Bot, FileText, MessageSquare } from "lucide-react";
import { relativeTime } from "@/lib/utils";
import { TodayModuleFrame } from "./TodayModuleFrame";
import { getTodayModuleKind } from "@/lib/today-module-map";

function updateIcon(kind: string) {
  if (kind.includes("chat") || kind.includes("reply")) return MessageSquare;
  if (kind.includes("report")) return FileText;
  if (kind.includes("blocked") || kind.includes("fail")) return AlertCircle;
  return Bot;
}

function updateTone(kind: string) {
  if (kind.includes("blocked") || kind.includes("fail")) return "var(--copper-active)";
  if (kind.includes("chat") || kind.includes("reply")) return "#7ea7ff";
  return "color-mix(in oklab, var(--copper-champagne) 70%, white)";
}

export function AgentInboxCard({ items }: { items: TodayAgentInboxItem[] }) {
  return (
    <section className="space-y-4">
      <h2
        className="px-1 text-[11px] font-bold uppercase tracking-[0.22em]"
        style={{ color: "color-mix(in oklab, var(--copper-text) 38%, transparent)" }}
      >
        Recent updates
      </h2>
      <TodayModuleFrame kind={getTodayModuleKind("recent-updates")} className="space-y-3">
        {items.length === 0 ? (
          <p className="px-1 text-sm" style={{ color: "color-mix(in oklab, var(--copper-text) 44%, transparent)" }}>
            Your agent inbox is quiet.
          </p>
        ) : (
          items.map((item) => {
            const Icon = updateIcon(item.kind);
            const tone = updateTone(item.kind);

            return (
              <div key={item.id} className="flex items-start gap-3 px-1">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `color-mix(in oklab, ${tone} 12%, transparent)`,
                    color: tone,
                  }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm" style={{ color: "var(--copper-text)" }}>
                    {item.title}
                  </p>
                  {item.summary && (
                    <p
                      className="line-clamp-2 text-xs italic"
                      style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
                    >
                      {item.summary}
                    </p>
                  )}
                  <p
                    className="text-[10px] font-medium uppercase tracking-[0.16em]"
                    style={{ color: "color-mix(in oklab, var(--copper-text) 26%, transparent)" }}
                  >
                    {item.occurredAt ? relativeTime(item.occurredAt) : "Today"}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </TodayModuleFrame>
    </section>
  );
}
