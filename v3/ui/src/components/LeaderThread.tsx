import { useState } from "react";
import type { LeaderOutput } from "@paperclipai/shared";
import { Bot, MessageSquareText, SendHorizontal } from "lucide-react";
import { leaderApi } from "@/api/leader";
import { EmptyState } from "./EmptyState";
import { LeaderDecisionLog, type LeaderDecisionLogEntry } from "./LeaderDecisionLog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface LeaderTurn {
  id: string;
  prompt: string;
  decision: LeaderOutput;
}

export interface LeaderThreadProps {
  sendMessage?: (input: { message: string }) => Promise<LeaderOutput>;
}

function nextTurnId(currentLength: number) {
  return `leader-turn-${currentLength + 1}`;
}

export function LeaderThread({ sendMessage = leaderApi.sendMessage }: LeaderThreadProps) {
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<LeaderTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const decisionLogEntries: LeaderDecisionLogEntry[] = turns.map((turn) => ({
    id: turn.id,
    action: turn.decision.action,
    reasoning: turn.decision.reasoning,
    requiresReview: turn.decision.requires_review,
  }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || pending) return;

    setPending(true);
    setError(null);

    try {
      const decision = await sendMessage({ message });
      setTurns((current) => [
        ...current,
        {
          id: nextTurnId(current.length),
          prompt: message,
          decision,
        },
      ]);
      setDraft("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to contact the Leader");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.9fr)]">
      <Card className="gap-0 py-0">
        <CardHeader className="border-b px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-sm">Leader Chat</CardTitle>
              <CardDescription>
                Use the Leader for triage, judgment, and continuity-aware help.
              </CardDescription>
            </div>
            <Badge variant="outline" className="rounded-none uppercase tracking-[0.18em] text-[11px]">
              leader_chat
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 px-5 py-4">
          {turns.length === 0 ? (
            <EmptyState
              icon={MessageSquareText}
              message="Start with one ambiguous request and the Leader will respond with a validated decision."
            />
          ) : (
            <div className="space-y-4">
              {turns.map((turn) => (
                <div key={turn.id} className="space-y-3 border border-border bg-background p-4">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    <span>You</span>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{turn.prompt}</p>
                  <div className="border-t border-border pt-3">
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <Bot className="h-3.5 w-3.5" />
                      <span>Leader</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-foreground whitespace-pre-wrap">
                      {turn.decision.user_response}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form className="space-y-3 border-t border-border pt-4" onSubmit={handleSubmit}>
            <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Message
            </label>
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask the Leader to clarify the next step, shape work, or decide whether delegation is necessary."
              disabled={pending}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                The Leader should answer directly before delegating.
              </p>
              <Button type="submit" disabled={pending || draft.trim().length === 0}>
                <SendHorizontal className="h-4 w-4" />
                {pending ? "Sending..." : "Ask Leader"}
              </Button>
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </form>
        </CardContent>
      </Card>

      <LeaderDecisionLog entries={decisionLogEntries} />
    </div>
  );
}
