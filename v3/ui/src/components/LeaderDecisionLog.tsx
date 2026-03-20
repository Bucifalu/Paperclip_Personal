import type { LeaderAction } from "@paperclipai/shared";
import { ClipboardList, ShieldAlert } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface LeaderDecisionLogEntry {
  id: string;
  action: LeaderAction;
  reasoning: string;
  requiresReview: boolean;
}

export function LeaderDecisionLog({ entries }: { entries: LeaderDecisionLogEntry[] }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b px-5 py-4">
        <CardTitle className="text-sm">Leader Decision Log</CardTitle>
        <CardDescription>
          Each non-trivial Leader response shows the chosen action and why it was selected.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5 py-4">
        {entries.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            message="Leader decisions will appear here after the first chat turn."
          />
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="border border-border bg-background p-3">
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="outline" className="rounded-none text-[11px] uppercase tracking-[0.18em]">
                    {entry.action}
                  </Badge>
                  {entry.requiresReview ? (
                    <Badge variant="destructive" className="rounded-none">
                      <ShieldAlert className="h-3 w-3" />
                      Review
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-3 text-sm text-foreground">{entry.reasoning}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
