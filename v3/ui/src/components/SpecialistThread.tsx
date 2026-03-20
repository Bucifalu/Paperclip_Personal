import { useState } from "react";
import { Bot, Sparkles, SendHorizontal } from "lucide-react";
import {
  agentChatsApi,
  type AgentChatMessage,
  type AgentChatPromotionResult,
  type AgentChatRecord,
} from "@/api/agentChats";
import { EmptyState } from "./EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export interface SpecialistThreadProps {
  companyId: string;
  specialist?: string;
  activeProjectId?: string;
  createChat?: typeof agentChatsApi.create;
  sendMessage?: typeof agentChatsApi.sendMessage;
  promoteMessage?: typeof agentChatsApi.promoteToTask;
}

export function SpecialistThread({
  companyId,
  specialist = "research",
  activeProjectId,
  createChat = agentChatsApi.create,
  sendMessage = agentChatsApi.sendMessage,
  promoteMessage = agentChatsApi.promoteToTask,
}: SpecialistThreadProps) {
  const [chat, setChat] = useState<AgentChatRecord | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [promotionPendingId, setPromotionPendingId] = useState<string | null>(null);
  const [promotionResult, setPromotionResult] = useState<AgentChatPromotionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function ensureChat() {
    if (chat) return chat;
    const created = await createChat({ companyId, specialist, activeProjectId });
    setChat(created);
    return created;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || pending) return;

    setPending(true);
    setError(null);

    try {
      const currentChat = await ensureChat();
      const turn = await sendMessage(currentChat.id, { message });
      setChat(turn.chat);
      setDraft("");
      setPromotionResult(null);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Failed to contact the specialist",
      );
    } finally {
      setPending(false);
    }
  }

  const messages: AgentChatMessage[] = chat?.messages ?? [];

  async function handlePromote(message: AgentChatMessage) {
    if (!chat || promotionPendingId || message.role !== "assistant") return;
    setPromotionPendingId(message.id);
    setError(null);

    try {
      const result = await promoteMessage(chat.id, {
        messageId: message.id,
        title: message.artifact?.title ?? "Promoted specialist result",
        priority: "medium",
      });
      setChat(result.chat);
      setPromotionResult(result);
    } catch (promotionError) {
      setError(
        promotionError instanceof Error ? promotionError.message : "Failed to promote specialist output",
      );
    } finally {
      setPromotionPendingId(null);
    }
  }

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-sm">Direct Specialist Chat</CardTitle>
            <CardDescription>
              Use a specialist directly when you want freeform execution without Leader mediation.
            </CardDescription>
          </div>
          <Badge variant="outline" className="rounded-none uppercase tracking-[0.18em] text-[11px]">
            {specialist}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-5 py-4">
        {messages.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            message="Start a direct specialist turn and promote the useful result into durable work later."
          />
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="space-y-2 border border-border bg-background p-4">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  {message.role === "assistant" ? <Bot className="h-3.5 w-3.5" /> : null}
                  <span>{message.role === "assistant" ? specialist : "You"}</span>
                </div>
                <p className="text-sm whitespace-pre-wrap text-foreground">{message.content}</p>
                {message.artifact ? (
                  <div className="border-t border-border pt-3">
                    <div className="text-xs text-muted-foreground">Artifact: {message.artifact.title}</div>
                    <div className="mt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handlePromote(message)}
                        disabled={promotionPendingId === message.id}
                      >
                        {promotionPendingId === message.id ? "Promoting..." : "Promote to Task"}
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}

        {promotionResult ? (
          <div className="rounded-md border border-border bg-background px-4 py-3 text-sm text-foreground">
            Promoted to task: {promotionResult.task.title}
          </div>
        ) : null}

        <form className="space-y-3 border-t border-border pt-4" onSubmit={handleSubmit}>
          <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Message
          </label>
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask the specialist directly for focused execution."
            disabled={pending}
          />
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Durable truth still needs promotion into project work or memory.
            </p>
            <Button type="submit" disabled={pending || draft.trim().length === 0}>
              <SendHorizontal className="h-4 w-4" />
              {pending ? "Sending..." : "Ask Specialist"}
            </Button>
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}
