import type { ReactNode } from "react";

interface SidebarSectionProps {
  label: string;
  children: ReactNode;
  compact?: boolean;
}

export function SidebarSection({ label, children, compact = false }: SidebarSectionProps) {
  return (
    <div>
      <div
        className={
          compact
            ? "px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground/45"
            : "px-3 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground/45"
        }
      >
        {label}
      </div>
      <div className="mt-0.5 flex flex-col gap-0.5">{children}</div>
    </div>
  );
}
