import { useState } from "react";
import { cn } from "../lib/utils";
import { issueStatusIcon, issueStatusIconDefault } from "../lib/status-colors";
import { taskStatusOptions } from "../lib/task-detail-actions";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const allStatuses = taskStatusOptions.map((option) => option.value);

function statusLabel(status: string): string {
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

interface StatusIconProps {
  status: string;
  onChange?: (status: string) => void;
  className?: string;
  showLabel?: boolean;
}

export function StatusIcon({ status, onChange, className, showLabel }: StatusIconProps) {
  const [open, setOpen] = useState(false);
  const colorClass = issueStatusIcon[status] ?? issueStatusIconDefault;
  const isDone = status === "done";

  const circle = (
    <span
      className={cn(
        "relative inline-flex h-4 w-4 rounded-full border-2 shrink-0",
        colorClass,
        onChange && !showLabel && "cursor-pointer",
        className
      )}
    >
      {isDone && (
        <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-current" />
      )}
    </span>
  );

  if (!onChange) return showLabel ? <span className="inline-flex items-center gap-1.5">{circle}<span className="text-sm">{statusLabel(status)}</span></span> : circle;

  const trigger = showLabel ? (
    <button
      className="inline-flex items-center gap-1.5 cursor-pointer rounded px-1 -mx-1 py-0.5 transition-colors"
      style={{ color: "var(--copper-text)" }}
    >
      {circle}
      <span className="text-[13px]">{statusLabel(status)}</span>
    </button>
  ) : circle;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="w-44 p-1"
        align="start"
        style={{
          background: "color-mix(in oklab, var(--today-shell-subpanel) 98%, black 2%)",
          border: "1px solid color-mix(in oklab, var(--copper-border-idle) 80%, transparent)",
          boxShadow: "0 8px 24px oklch(0 0 0 / 0.45)",
        }}
      >
        {allStatuses.map((s) => (
          <button
            key={s}
            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] transition-colors"
            style={{
              background: s === status
                ? "color-mix(in oklab, var(--copper-active) 14%, transparent)"
                : "transparent",
              color: "var(--copper-text)",
            }}
            onMouseEnter={(e) => {
              if (s !== status) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
            }}
            onMouseLeave={(e) => {
              if (s !== status) (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
            onClick={() => {
              onChange(s);
              setOpen(false);
            }}
          >
            <StatusIcon status={s} />
            {statusLabel(s)}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
