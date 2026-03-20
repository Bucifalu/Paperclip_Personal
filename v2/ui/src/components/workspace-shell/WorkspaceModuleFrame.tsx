import { cn } from "@/lib/utils";
import type { ModuleKind } from "@/lib/copper-command-deck";

const KIND_CLASS: Record<ModuleKind, string> = {
  hero: "today-stitch-panel today-stitch-panel-hero",
  card: "today-stitch-panel today-stitch-panel-card",
  micro: "today-stitch-panel today-stitch-panel-micro",
};

interface WorkspaceModuleFrameProps {
  kind: ModuleKind;
  className?: string;
  children: React.ReactNode;
}

export function WorkspaceModuleFrame({ kind, className, children }: WorkspaceModuleFrameProps) {
  return (
    <section data-module-kind={kind} className={cn("today-module-frame", KIND_CLASS[kind], className)}>
      {children}
    </section>
  );
}
