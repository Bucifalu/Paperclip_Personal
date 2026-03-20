import { TodayModuleFrame } from "./TodayModuleFrame";

interface TodayMicroStatusStripItem {
  label: string;
  value: string | number;
  tone?: "default" | "live";
}

export function TodayMicroStatusStrip({
  items,
  title = "Signal lane",
}: {
  items: TodayMicroStatusStripItem[];
  title?: string;
}) {
  return (
    <TodayModuleFrame kind="micro" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: "color-mix(in oklab, var(--copper-champagne) 58%, white)" }}
        >
          {title}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className={`liquid-glass-chip ${item.tone === "live" ? "liquid-glass-chip-live" : ""}`}
          >
            <span className="liquid-glass-chip-label">{item.label}</span>
            <span className="liquid-glass-chip-value">{item.value}</span>
          </div>
        ))}
      </div>
    </TodayModuleFrame>
  );
}
