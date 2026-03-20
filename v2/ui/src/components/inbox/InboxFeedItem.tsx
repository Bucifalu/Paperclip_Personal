import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  FolderOpen,
  RotateCcw,
  ShieldCheck,
  UserPlus2,
  X,
  XCircle,
  Clock3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { timeAgo } from "@/lib/timeAgo";
import type { MixedInboxItem } from "@/lib/inbox";

export interface InboxFeedItemProps {
  item: MixedInboxItem;
  selected?: boolean;
  onClick: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  onOpenRun?: () => void;
}

const KIND_CONFIG = {
  alert: {
    label: "Alert",
    dot: "#e05b5b",
    icon: AlertTriangle,
  },
  failed_run: {
    label: "Failed run",
    dot: "#e05b5b",
    icon: XCircle,
  },
  approval: {
    label: "Approval",
    dot: "#C57A4A",
    icon: ShieldCheck,
  },
  join_request: {
    label: "Join request",
    dot: "#C57A4A",
    icon: UserPlus2,
  },
  activity: {
    label: "Activity",
    dot: "#8f98a7",
    icon: Clock3,
  },
} as const;

function ActionButton({
  children,
  onClick,
  copper,
}: {
  children: React.ReactNode;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  copper?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
        copper
          ? "text-[#C57A4A]"
          : "text-[color:color-mix(in_oklab,var(--copper-text)_55%,transparent)]",
      )}
      style={{
        borderColor: copper
          ? "color-mix(in oklab, var(--copper-active) 28%, transparent)"
          : "color-mix(in oklab, var(--copper-border-idle) 68%, transparent)",
        background: copper
          ? "color-mix(in oklab, var(--copper-active) 12%, transparent)"
          : "color-mix(in oklab, var(--today-shell-subpanel) 68%, transparent)",
      }}
    >
      {children}
    </button>
  );
}

export function InboxFeedItem({
  item,
  selected,
  onClick,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
  onOpenRun,
}: InboxFeedItemProps) {
  const config = KIND_CONFIG[item.kind];
  const Icon = config.icon;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "group rounded-[24px] border px-4 py-3 transition-colors",
        selected
          ? "text-[var(--copper-text)]"
          : "text-[color:color-mix(in_oklab,var(--copper-text)_88%,transparent)] hover:text-[var(--copper-text)]",
      )}
      style={{
        borderColor: selected
          ? "color-mix(in oklab, var(--copper-active) 30%, transparent)"
          : "color-mix(in oklab, var(--copper-border-idle) 46%, transparent)",
        background: selected
          ? "color-mix(in oklab, var(--copper-active) 9%, var(--today-shell-subpanel))"
          : "color-mix(in oklab, var(--today-shell-subpanel) 36%, transparent)",
        boxShadow: selected
          ? "inset 0 1px 0 rgba(255,255,255,0.03)"
          : "none",
      }}
    >
      <div className="flex items-start gap-3">
        <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: `color-mix(in oklab, ${config.dot} 14%, var(--today-shell-subpanel))`,
            color: config.dot,
          }}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                  style={{
                    background:
                      "color-mix(in oklab, var(--today-shell-subpanel) 74%, transparent)",
                    color: config.dot,
                  }}
                >
                  {item.isUnread ? (
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: config.dot }}
                    />
                  ) : null}
                  {config.label}
                </span>
                {item.projectName ? (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px]"
                    style={{
                      background:
                        "color-mix(in oklab, var(--today-shell-subpanel) 74%, transparent)",
                      color:
                        "color-mix(in oklab, var(--copper-text) 48%, transparent)",
                    }}
                  >
                    <FolderOpen className="h-3 w-3" />
                    {item.projectName}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 truncate text-[14px] font-medium">{item.title}</p>
            </div>
            <span
              className="shrink-0 text-[10px] tabular-nums"
              style={{
                color:
                  "color-mix(in oklab, var(--copper-text) 30%, transparent)",
              }}
            >
              {timeAgo(item.timestamp)}
            </span>
          </div>

          {item.body ? (
            <p
              className="mt-1 line-clamp-2 text-[12px] leading-relaxed"
              style={{
                color:
                  "color-mix(in oklab, var(--copper-text) 46%, transparent)",
              }}
            >
              {item.body}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {item.kind === "approval" || item.kind === "join_request" ? (
              <>
                {onApprove ? (
                  <ActionButton
                    copper
                    onClick={(event) => {
                      event.stopPropagation();
                      onApprove();
                    }}
                  >
                    <Check className="h-3 w-3" />
                    Approve
                  </ActionButton>
                ) : null}
                {onReject ? (
                  <ActionButton
                    onClick={(event) => {
                      event.stopPropagation();
                      onReject();
                    }}
                  >
                    <X className="h-3 w-3" />
                    Reject
                  </ActionButton>
                ) : null}
              </>
            ) : null}

            {item.kind === "failed_run" ? (
              <>
                {onOpenRun ? (
                  <ActionButton
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenRun();
                    }}
                  >
                    <ArrowUpRight className="h-3 w-3" />
                    View run
                  </ActionButton>
                ) : null}
                {onRetry ? (
                  <ActionButton
                    onClick={(event) => {
                      event.stopPropagation();
                      onRetry();
                    }}
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry
                  </ActionButton>
                ) : null}
              </>
            ) : null}

            {item.kind === "alert" && onDismiss ? (
              <ActionButton
                onClick={(event) => {
                  event.stopPropagation();
                  onDismiss();
                }}
              >
                <X className="h-3 w-3" />
                Dismiss
              </ActionButton>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
