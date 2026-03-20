import { Link } from "@/lib/router";
import { ArrowUpRight, Check, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { timeAgo } from "@/lib/timeAgo";
import type { Issue } from "@paperclipai/shared";
import type { MixedInboxItem } from "@/lib/inbox";

interface InboxPreviewPaneProps {
  item: MixedInboxItem;
  agentById: Map<string, string>;
  issueById: Map<string, Issue>;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRetry: (runId: string, agentId: string) => void;
  onDismiss: (key: string) => void;
}

export function InboxPreviewPane({
  item,
  agentById,
  issueById,
  onApprove,
  onReject,
  onRetry,
  onDismiss,
}: InboxPreviewPaneProps) {
  const issue = item.issueId ? (issueById.get(item.issueId) ?? null) : null;
  const agentName = item.agentId ? (agentById.get(item.agentId) ?? null) : null;

  return (
    <aside
      className="flex w-full shrink-0 flex-col border-t md:w-[380px] md:border-t-0 md:border-l"
      style={{
        borderColor:
          "color-mix(in oklab, var(--copper-border-idle) 44%, transparent)",
        background:
          "color-mix(in oklab, var(--today-shell-subpanel) 34%, transparent)",
      }}
    >
      <div
        className="border-b px-5 py-4"
        style={{
          borderColor:
            "color-mix(in oklab, var(--copper-border-idle) 44%, transparent)",
        }}
      >
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.16em]"
          style={{
            color:
              "color-mix(in oklab, var(--copper-text) 34%, transparent)",
          }}
        >
          Preview
        </p>
        <h2 className="mt-2 text-[15px] font-semibold text-[var(--copper-text)]">
          {item.title}
        </h2>
        <p
          className="mt-1 text-[12px]"
          style={{
            color:
              "color-mix(in oklab, var(--copper-text) 42%, transparent)",
          }}
        >
          {timeAgo(item.timestamp)}
        </p>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        {agentName ? <PreviewBlock label="Agent" value={agentName} /> : null}
        {item.projectName ? (
          <PreviewBlock label="Project" value={item.projectName} />
        ) : null}
        {item.body ? <PreviewBlock label="Details" value={item.body} multiline /> : null}

        {issue ? (
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color:
                  "color-mix(in oklab, var(--copper-text) 34%, transparent)",
              }}
            >
              Linked task
            </p>
            <Link
              to={`/tasks/${issue.identifier ?? issue.id}`}
              className="mt-2 flex items-center gap-2 rounded-[20px] border px-3 py-3 no-underline transition-colors hover:bg-[rgba(255,255,255,0.04)]"
              style={{
                borderColor:
                  "color-mix(in oklab, var(--copper-border-idle) 60%, transparent)",
                color: "var(--copper-text)",
              }}
            >
              <span className="min-w-0 flex-1 truncate text-[13px]">
                {issue.title}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        ) : null}
      </div>

      <div
        className="border-t px-5 py-4"
        style={{
          borderColor:
            "color-mix(in oklab, var(--copper-border-idle) 44%, transparent)",
        }}
      >
        <div className="flex flex-wrap gap-2">
          {item.kind === "approval" || item.kind === "join_request" ? (
            <>
              <Button
                type="button"
                size="sm"
                className="rounded-full"
                style={{
                  background:
                    "color-mix(in oklab, var(--copper-active) 18%, transparent)",
                  border:
                    "1px solid color-mix(in oklab, var(--copper-active) 28%, transparent)",
                  color: "#C57A4A",
                }}
                onClick={() => onApprove(item.approvalId ?? item.joinRequestId!)}
              >
                <Check className="mr-1.5 h-4 w-4" />
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() => onReject(item.approvalId ?? item.joinRequestId!)}
              >
                <X className="mr-1.5 h-4 w-4" />
                Reject
              </Button>
            </>
          ) : null}

          {item.kind === "failed_run" && item.runId && item.agentId ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="rounded-full"
                onClick={() => onRetry(item.runId!, item.agentId!)}
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Retry
              </Button>
              <Link
                to={`/agents/${item.agentId}/runs/${item.runId}`}
                className="inline-flex h-9 items-center rounded-full border px-3 text-[12px] font-medium no-underline"
                style={{
                  borderColor:
                    "color-mix(in oklab, var(--copper-border-idle) 60%, transparent)",
                  color:
                    "color-mix(in oklab, var(--copper-text) 60%, transparent)",
                }}
              >
                <ArrowUpRight className="mr-1.5 h-4 w-4" />
                Open run
              </Link>
            </>
          ) : null}

          {item.kind === "alert" && item.alertKey ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={() => onDismiss(item.alertKey!)}
            >
              <X className="mr-1.5 h-4 w-4" />
              Dismiss
            </Button>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

function PreviewBlock({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div>
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.16em]"
        style={{
          color:
            "color-mix(in oklab, var(--copper-text) 34%, transparent)",
        }}
      >
        {label}
      </p>
      <p
        className="mt-2 text-[13px] leading-relaxed"
        style={{
          color: multiline
            ? "color-mix(in oklab, var(--copper-text) 72%, transparent)"
            : "color-mix(in oklab, var(--copper-text) 60%, transparent)",
        }}
      >
        {value}
      </p>
    </div>
  );
}
