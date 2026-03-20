import { cn } from "@/lib/utils";

interface CopperMovingBorderProps {
  active?: boolean;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Aceternity-inspired moving border for structural emphasis.
 * Renders a subtle edge shimmer when `active` is true.
 * Falls back to a static copper hairline when inactive.
 */
export function CopperMovingBorder({
  active = false,
  className,
  children,
}: CopperMovingBorderProps) {
  return (
    <div
      className={cn(
        "relative transition-colors duration-300",
        active ? "copper-shimmer" : "",
        className,
      )}
      style={{
        border: active
          ? "1.5px solid var(--copper-active)"
          : "1px solid var(--copper-border-idle)",
        borderRadius: "var(--copper-radius-card)",
      }}
    >
      {children}
    </div>
  );
}
