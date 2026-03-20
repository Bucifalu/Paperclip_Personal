import { cn } from "@/lib/utils";

interface CopperWaveBarProps {
  /** Number of bars to render (default 5). */
  bars?: number;
  /** Whether the wave is actively animating. */
  active?: boolean;
  className?: string;
}

/**
 * Voice / listening state wave bar.
 * ReactBits-inspired waveform visualization using pure CSS.
 */
export function CopperWaveBar({ bars = 5, active = false, className }: CopperWaveBarProps) {
  return (
    <div
      className={cn("flex items-end gap-[3px]", className)}
      role="presentation"
      aria-hidden="true"
    >
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className={cn(
            "inline-block w-[3px] rounded-full transition-transform",
            active ? "" : "scale-y-[0.3]",
          )}
          style={{
            height: "1rem",
            background: active
              ? "var(--copper-active)"
              : "var(--copper-border-idle)",
            animation: active
              ? `copper-wave 1.2s ease-in-out ${i * 0.15}s infinite`
              : "none",
            transformOrigin: "bottom",
          }}
        />
      ))}
    </div>
  );
}
