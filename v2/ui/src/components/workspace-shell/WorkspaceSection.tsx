import { cn } from "@/lib/utils";
import { WorkspaceModuleFrame } from "./WorkspaceModuleFrame";

interface WorkspaceSectionProps {
  title?: string;
  eyebrow?: string;
  kind?: "hero" | "card" | "micro";
  className?: string;
  headerClassName?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function WorkspaceSection({
  title,
  eyebrow,
  kind = "card",
  className,
  headerClassName,
  actions,
  children,
}: WorkspaceSectionProps) {
  return (
    <WorkspaceModuleFrame kind={kind} className={className}>
      {title || eyebrow || actions ? (
        <div className={cn("mb-4 flex items-start justify-between gap-3", headerClassName)}>
          <div className="min-w-0">
            {eyebrow ? (
              <p
                className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: "color-mix(in oklab, var(--copper-text) 40%, transparent)" }}
              >
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="text-[0.95rem] font-semibold" style={{ color: "var(--copper-champagne)" }}>
                {title}
              </h2>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </WorkspaceModuleFrame>
  );
}
