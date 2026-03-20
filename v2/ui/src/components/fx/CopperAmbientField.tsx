import { cn } from "@/lib/utils";

interface CopperAmbientFieldProps {
  className?: string;
  children?: React.ReactNode;
}

/**
 * Soft hero background drift — ReactBits-inspired ambient motion.
 * Uses CSS keyframes; no external dependency.
 */
export function CopperAmbientField({ className, children }: CopperAmbientFieldProps) {
  return (
    <div
      className={cn(
        "copper-ambient relative overflow-hidden rounded-[var(--copper-radius-hero)]",
        className,
      )}
      style={{
        background:
          "radial-gradient(circle at 18% 18%, color-mix(in oklab, white 12%, transparent), transparent 34%), radial-gradient(circle at 78% 24%, color-mix(in oklab, var(--copper-champagne) 18%, transparent), transparent 28%), linear-gradient(145deg, color-mix(in oklab, var(--copper-panel) 82%, var(--copper-bg)), color-mix(in oklab, var(--copper-raised) 78%, var(--copper-smoked) 8%) 48%, color-mix(in oklab, var(--copper-panel) 86%, var(--copper-bg)))",
        backgroundSize: "170% 170%",
      }}
    >
      {children}
    </div>
  );
}
