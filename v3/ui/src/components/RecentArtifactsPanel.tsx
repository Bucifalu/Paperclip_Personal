import { Link } from "@/lib/router";
import { relativeTime } from "../lib/utils";

export interface RecentArtifactItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  updatedAt: Date | string;
}

interface RecentArtifactsPanelProps {
  items: RecentArtifactItem[];
}

export function RecentArtifactsPanel({ items }: RecentArtifactsPanelProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Recent Artifacts
          </p>
          <h2 className="mt-2 text-lg font-semibold text-foreground">Returned work worth reopening</h2>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-border px-4 py-4 text-sm text-muted-foreground">
          No recent artifacts yet.
        </div>
      ) : (
        <div className="mt-5 divide-y divide-border rounded-lg border border-border bg-background">
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.href}
              className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent/30"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-foreground">{item.title}</div>
                <div className="truncate text-xs text-muted-foreground">{item.subtitle}</div>
              </div>
              <div className="shrink-0 text-xs text-muted-foreground">{relativeTime(item.updatedAt)}</div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
