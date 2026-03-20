import { useState } from "react";
import { ArrowUp, ArrowDown, Minus, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";
import { priorityColor, priorityColorDefault } from "../lib/status-colors";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const priorityConfig: Record<string, { icon: typeof ArrowUp; color: string; label: string }> = {
  critical: { icon: AlertTriangle, color: priorityColor.critical ?? priorityColorDefault, label: "Critical" },
  high: { icon: ArrowUp, color: priorityColor.high ?? priorityColorDefault, label: "High" },
  medium: { icon: Minus, color: priorityColor.medium ?? priorityColorDefault, label: "Medium" },
  low: { icon: ArrowDown, color: priorityColor.low ?? priorityColorDefault, label: "Low" },
};

const allPriorities = ["critical", "high", "medium", "low"];

interface PriorityIconProps {
  priority: string;
  onChange?: (priority: string) => void;
  className?: string;
  showLabel?: boolean;
}

export function PriorityIcon({ priority, onChange, className, showLabel }: PriorityIconProps) {
  const [open, setOpen] = useState(false);
  const config = priorityConfig[priority] ?? priorityConfig.medium!;
  const Icon = config.icon;

  const icon = (
    <span
      className={cn(
        "inline-flex items-center justify-center shrink-0",
        config.color,
        onChange && !showLabel && "cursor-pointer",
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </span>
  );

  if (!onChange) return showLabel ? <span className="inline-flex items-center gap-1.5">{icon}<span className="text-sm">{config.label}</span></span> : icon;

  const trigger = showLabel ? (
    <button
      className="inline-flex items-center gap-1.5 cursor-pointer rounded px-1 -mx-1 py-0.5 transition-colors"
      style={{ color: "var(--copper-text)" }}
    >
      {icon}
      <span className="text-[13px]">{config.label}</span>
    </button>
  ) : icon;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className="w-40 p-1"
        align="start"
        style={{
          background: "color-mix(in oklab, var(--today-shell-subpanel) 98%, black 2%)",
          border: "1px solid color-mix(in oklab, var(--copper-border-idle) 80%, transparent)",
          boxShadow: "0 8px 24px oklch(0 0 0 / 0.45)",
        }}
      >
        {allPriorities.map((p) => {
          const c = priorityConfig[p]!;
          const PIcon = c.icon;
          return (
            <button
              key={p}
              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-[13px] transition-colors"
              style={{
                background: p === priority
                  ? "color-mix(in oklab, var(--copper-active) 14%, transparent)"
                  : "transparent",
                color: "var(--copper-text)",
              }}
              onMouseEnter={(e) => {
                if (p !== priority) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
              }}
              onMouseLeave={(e) => {
                if (p !== priority) (e.currentTarget as HTMLElement).style.background = "transparent";
              }}
              onClick={() => {
                onChange(p);
                setOpen(false);
              }}
            >
              <PIcon className={cn("h-3.5 w-3.5 shrink-0", c.color)} />
              {c.label}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
