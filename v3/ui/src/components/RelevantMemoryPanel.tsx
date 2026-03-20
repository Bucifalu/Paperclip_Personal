import type { BrainMemoryItem } from "@/api/brain";
import { Brain, Link2 } from "lucide-react";
import { EmptyState } from "./EmptyState";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RelevantMemoryPanel({ memories }: { memories: BrainMemoryItem[] }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b px-5 py-4">
        <CardTitle className="text-sm">Relevant Memory</CardTitle>
        <CardDescription>
          Distilled memory should appear where the current work can benefit from it.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-5 py-4">
        {memories.length === 0 ? (
          <EmptyState
            icon={Brain}
            message="Reusable memory will appear here once the system saves and retrieves it."
          />
        ) : (
          <div className="space-y-3">
            {memories.map((memory) => (
              <div key={memory.id} className="border border-border bg-background p-3">
                <p className="text-sm font-medium text-foreground">{memory.title}</p>
                <p className="mt-2 text-sm text-muted-foreground">{memory.summary}</p>
                {memory.links.length > 0 ? (
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Link2 className="h-3.5 w-3.5" />
                    <span>{memory.links.join(", ")}</span>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
