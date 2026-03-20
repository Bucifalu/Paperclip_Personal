import type { TodayRecentChat } from "@paperclipai/shared";
import { MessageSquare } from "lucide-react";
import { Link } from "@/lib/router";
import { relativeTime } from "@/lib/utils";
import { TodayModuleFrame } from "./TodayModuleFrame";
import { getTodayModuleKind } from "@/lib/today-module-map";

export function RecentChatsCard({ chats }: { chats: TodayRecentChat[] }) {
  return (
    <section className="space-y-4">
      <h2
        className="px-1 text-[11px] font-bold uppercase tracking-[0.22em]"
        style={{ color: "color-mix(in oklab, var(--copper-text) 38%, transparent)" }}
      >
        Chats
      </h2>
      <TodayModuleFrame kind={getTodayModuleKind("recent-chats")} className="space-y-2">
        {chats.length === 0 ? (
          <p className="px-1 text-sm" style={{ color: "color-mix(in oklab, var(--copper-text) 44%, transparent)" }}>
            No recent chats yet.
          </p>
        ) : (
          chats.map((chat) => (
            <Link
              key={chat.id}
              to="/chats"
              className="today-context-link flex items-start gap-3 rounded-[1rem] px-3 py-3 no-underline"
            >
              <MessageSquare className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--copper-champagne)" }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" style={{ color: "var(--copper-text)" }}>
                  {chat.title}
                </p>
                {chat.latestSummary && (
                  <p
                    className="mt-1 line-clamp-2 text-xs"
                    style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
                  >
                    {chat.latestSummary}
                  </p>
                )}
              </div>
              <span
                className="shrink-0 text-[10px] font-medium uppercase tracking-[0.16em]"
                style={{ color: "color-mix(in oklab, var(--copper-text) 24%, transparent)" }}
              >
                {relativeTime(chat.updatedAt)}
              </span>
            </Link>
          ))
        )}
      </TodayModuleFrame>
    </section>
  );
}
