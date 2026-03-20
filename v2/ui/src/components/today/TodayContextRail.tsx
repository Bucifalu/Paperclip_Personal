import { cn } from "@/lib/utils";

interface TodayContextRailProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Secondary support rail for Today.
 * It stays restrained at rest and wakes up through hover/focus depth instead of pulse.
 */
export function TodayContextRail({ className, children }: TodayContextRailProps) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {children}
    </div>
  );
}
