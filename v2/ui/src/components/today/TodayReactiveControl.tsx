import { useRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface TodayReactiveControlProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  chrome?: "pill" | "icon";
}

/**
 * Subtle pointer-aware control inspired by ReactBits glass-icons.
 * The implementation stays repo-owned and quiet at rest.
 */
export function TodayReactiveControl({
  chrome = "icon",
  className,
  onPointerMove,
  onPointerLeave,
  style,
  ...props
}: TodayReactiveControlProps) {
  const ref = useRef<HTMLButtonElement | null>(null);

  return (
    <button
      {...props}
      ref={ref}
      className={cn(
        "today-reactive-control",
        chrome === "pill" ? "today-reactive-control-pill" : "today-reactive-control-icon",
        className,
      )}
      style={style}
      onPointerMove={(event) => {
        const node = ref.current;
        if (node) {
          const rect = node.getBoundingClientRect();
          node.style.setProperty("--rb-x", `${event.clientX - rect.left}px`);
          node.style.setProperty("--rb-y", `${event.clientY - rect.top}px`);
        }
        onPointerMove?.(event);
      }}
      onPointerLeave={(event) => {
        const node = ref.current;
        if (node) {
          node.style.setProperty("--rb-x", "50%");
          node.style.setProperty("--rb-y", "50%");
        }
        onPointerLeave?.(event);
      }}
    />
  );
}
