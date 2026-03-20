import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Link } from "@/lib/router";
import { Button } from "@/components/ui/button";
import { Identity } from "./Identity";
import {
  ApprovalPayloadRenderer,
  defaultTypeIcon,
  typeIcon,
  typeLabel,
} from "./ApprovalPayload";
import { StatusBadge } from "./StatusBadge";
import { timeAgo } from "../lib/timeAgo";
import type { Agent, Approval } from "@paperclipai/shared";

const ACTIONABLE_STATUSES = new Set(["pending", "revision_requested"]);

interface ApprovalCardProps {
  approval: Approval;
  requesterAgent: Agent | null;
  onApprove: () => void;
  onReject: () => void;
  detailLink: string;
  isPending?: boolean;
}

export function ApprovalCard({
  approval,
  requesterAgent,
  onApprove,
  onReject,
  detailLink,
  isPending = false,
}: ApprovalCardProps) {
  const TypeIcon = typeIcon[approval.type] ?? defaultTypeIcon;
  const isActionable = ACTIONABLE_STATUSES.has(approval.status);

  return (
    <article
      className="today-stitch-panel today-stitch-panel-card relative overflow-hidden p-5"
      style={{
        borderColor: isActionable
          ? "color-mix(in oklab, var(--copper-active) 30%, var(--today-shell-border))"
          : undefined,
        background: isActionable
          ? "linear-gradient(180deg, color-mix(in oklab, var(--copper-active) 8%, var(--today-shell-surface)), var(--today-shell-surface))"
          : undefined,
      }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-20"
        style={{
          background:
            "radial-gradient(circle at top right, color-mix(in oklab, var(--copper-active) 12%, transparent), transparent 56%)",
        }}
      />

      <div className="relative flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border"
                style={{
                  borderColor: "color-mix(in oklab, var(--copper-active) 24%, var(--today-shell-border))",
                  background: "color-mix(in oklab, var(--copper-active) 12%, var(--today-shell-subpanel))",
                  color: "var(--copper-active)",
                }}
              >
                <TypeIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h3
                  className="truncate text-[0.98rem] font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--copper-text)" }}
                >
                  {typeLabel[approval.type] ?? approval.type.replace(/_/g, " ")}
                </h3>
                <div
                  className="mt-1 flex flex-wrap items-center gap-2 text-xs"
                  style={{ color: "color-mix(in oklab, var(--copper-text) 42%, transparent)" }}
                >
                  {requesterAgent ? (
                    <Identity
                      name={requesterAgent.name}
                      size="sm"
                      className="min-w-0"
                    />
                  ) : (
                    <span>Requested by an agent</span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {timeAgo(approval.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="rounded-2xl border px-4 py-3"
              style={{
                borderColor: "color-mix(in oklab, var(--copper-border-idle) 84%, white 4%)",
                background: "color-mix(in oklab, var(--today-shell-subpanel) 82%, transparent)",
              }}
            >
              <ApprovalPayloadRenderer type={approval.type} payload={approval.payload} />
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
            <StatusBadge status={approval.status} />
            <Button
              asChild
              size="sm"
              variant="outline"
              className="today-stitch-glass-button today-stitch-glass-button-secondary h-9 rounded-full px-3"
            >
              <Link to={detailLink}>Open</Link>
            </Button>
          </div>
        </div>

        {approval.decisionNote ? (
          <div
            className="rounded-2xl border px-4 py-3 text-sm"
            style={{
              borderColor: "color-mix(in oklab, var(--copper-border-idle) 84%, white 3%)",
              background: "color-mix(in oklab, var(--today-shell-subpanel) 72%, transparent)",
              color: "color-mix(in oklab, var(--copper-text) 70%, transparent)",
            }}
          >
            {approval.decisionNote}
          </div>
        ) : null}

        {isActionable ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onReject}
              disabled={isPending}
              className="h-9 rounded-full px-4"
            >
              <XCircle className="mr-1.5 h-3.5 w-3.5" />
              Reject
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onApprove}
              disabled={isPending}
              className="today-stitch-glass-button today-stitch-glass-button-primary h-9 rounded-full px-4"
            >
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              {isPending ? "Saving..." : "Approve"}
            </Button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
