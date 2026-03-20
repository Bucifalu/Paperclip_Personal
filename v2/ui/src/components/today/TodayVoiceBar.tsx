import type { EventState } from "@/lib/today-motion";
import { resolveLiveEventProfile } from "@/lib/today-motion";
import { cn } from "@/lib/utils";
import { Mic, Sparkles, Upload } from "lucide-react";
import { CopperWaveBar } from "@/components/fx/CopperWaveBar";

function stateLabel(state: EventState) {
  switch (state) {
    case "listening":
      return "Listening";
    case "thinking":
      return "Thinking";
    case "uploading":
      return "Uploading";
    case "running":
      return "Running";
    case "complete":
      return "Complete";
    default:
      return "Idle";
  }
}

function StateIcon({ state }: { state: EventState }) {
  if (state === "uploading") return <Upload className="h-4 w-4" />;
  if (state === "thinking" || state === "complete") return <Sparkles className="h-4 w-4" />;
  return <Mic className="h-4 w-4" />;
}

export function TodayVoiceBar({
  state = "idle",
  className,
}: {
  state?: EventState;
  className?: string;
}) {
  const profile = resolveLiveEventProfile("hero-composer", state, false);
  const active = state !== "idle";

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-xl border px-3 py-2",
        profile.className,
        className,
      )}
      style={{
        borderColor: active ? "var(--copper-border-live)" : "var(--copper-border-idle)",
        background: active
          ? "color-mix(in oklab, var(--copper-smoked) 12%, transparent)"
          : "color-mix(in oklab, var(--copper-bg) 42%, transparent)",
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="flex h-8 w-8 items-center justify-center rounded-full border"
          style={{
            borderColor: active ? "var(--copper-border-live)" : "var(--copper-border-idle)",
            color: active ? "var(--copper-active)" : "var(--copper-champagne)",
          }}
        >
          <StateIcon state={state} />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--copper-champagne)" }}>
            Voice surface
          </p>
          <p className="text-sm" style={{ color: "var(--copper-text)" }}>
            {stateLabel(state)}
          </p>
        </div>
      </div>
      <CopperWaveBar active={active} />
    </div>
  );
}
