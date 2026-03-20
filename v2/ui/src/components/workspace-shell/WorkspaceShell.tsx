import { cn } from "@/lib/utils";

interface WorkspaceShellProps {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  className?: string;
}

export function WorkspaceShell({ primary, secondary, className }: WorkspaceShellProps) {
  return (
    <div className={cn("mx-auto w-full max-w-[1240px] px-4 py-6 md:px-8 md:py-8", className)}>
      <div className="today-stitch-canvas grid grid-cols-1 gap-8 xl:grid-cols-12 xl:items-start">
        <div className={cn("flex flex-col gap-6", secondary ? "xl:col-span-8" : "xl:col-span-12")}>{primary}</div>
        {secondary ? <div className="flex flex-col gap-6 xl:col-span-4">{secondary}</div> : null}
      </div>
    </div>
  );
}
