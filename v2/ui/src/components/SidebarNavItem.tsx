import { NavLink } from "@/lib/router";
import { cn } from "../lib/utils";
import { useSidebar } from "../context/SidebarContext";
import type { LucideIcon } from "lucide-react";

interface SidebarNavItemProps {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  className?: string;
  variant?: "default" | "stitch";
  badge?: number;
  badgeTone?: "default" | "danger";
  alert?: boolean;
  liveCount?: number;
}

export function SidebarNavItem({
  to,
  label,
  icon: Icon,
  end,
  className,
  variant = "default",
  badge,
  badgeTone = "default",
  alert = false,
  liveCount,
}: SidebarNavItemProps) {
  const { isMobile, setSidebarOpen } = useSidebar();

  return (
    <NavLink
      to={to}
      end={end}
      onClick={() => { if (isMobile) setSidebarOpen(false); }}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2.5 rounded-md px-3 py-2 text-[14px] font-semibold transition-colors",
          isActive
            ? "text-[var(--copper-champagne)]"
            : "text-[color:color-mix(in_oklab,var(--copper-text)_74%,transparent)] hover:text-[var(--copper-text)]",
          className,
        )
      }
      style={({ isActive }) => ({
        background: isActive
          ? "color-mix(in oklab, white 11%, transparent)"
          : "transparent",
      })}
    >
      <span className="relative shrink-0">
        <Icon className={cn("h-4 w-4", variant === "stitch" ? "opacity-95" : "opacity-90")} />
        {alert && (
          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-red-500 shadow-[0_0_0_2px_hsl(var(--background))]" />
        )}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {liveCount != null && liveCount > 0 && (
        <span className="ml-auto flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span
              className="animate-pulse absolute inline-flex h-full w-full rounded-full opacity-75"
              style={{ background: "#3483ff" }}
            />
            <span
              className="relative inline-flex rounded-full h-2 w-2"
              style={{ background: "#3483ff" }}
            />
          </span>
          <span className="text-[12px] font-medium" style={{ color: "#4f94ff" }}>
            {liveCount} live
          </span>
        </span>
      )}
      {badge != null && badge > 0 && (
        <span
          className={cn(
            "ml-auto rounded-full px-1.5 py-0.5 text-xs leading-none",
            badgeTone === "danger"
              ? "bg-red-600/90 text-red-50"
              : "bg-primary text-primary-foreground",
          )}
        >
          {badge}
        </span>
      )}
    </NavLink>
  );
}
