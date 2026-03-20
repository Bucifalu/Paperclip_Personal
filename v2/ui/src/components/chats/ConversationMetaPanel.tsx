import { useEffect, useState } from "react";
import type { Agent, Conversation, ConversationMessage } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildConversationRecoveryPreview } from "@/lib/conversation-recovery";

interface ConversationMetaPanelProps {
  conversation: Conversation & { latestSummary?: string | null };
  messages: ConversationMessage[];
  agent?: Agent;
  onUpdate: (data: Record<string, unknown>) => void;
}

export function ConversationMetaPanel({
  conversation,
  messages,
  agent,
  onUpdate,
}: ConversationMetaPanelProps) {
  const [title, setTitle] = useState(conversation.title);
  const recovery = buildConversationRecoveryPreview({
    latestSummary: conversation.latestSummary,
    messages,
  });

  useEffect(() => {
    setTitle(conversation.title);
  }, [conversation.title]);

  return (
    <aside className="hidden w-80 shrink-0 border-l border-border bg-background xl:flex xl:flex-col">
      <div className="border-b border-border p-4">
        <h2 className="text-sm font-semibold">Chat details</h2>
      </div>
      <div className="flex flex-1 flex-col gap-5 p-4">
        <div className="space-y-2">
          <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Title</label>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={() => {
              const trimmed = title.trim();
              if (trimmed && trimmed !== conversation.title) {
                onUpdate({ title: trimmed });
              } else {
                setTitle(conversation.title);
              }
            }}
          />
        </div>

        <div className="space-y-1 text-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Primary agent</p>
          <p>{agent?.name ?? "Unknown agent"}</p>
        </div>

        <div className="space-y-2 rounded-lg border border-border bg-card p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Latest summary</p>
          <p className="text-sm">{recovery.summary}</p>
          {recovery.recentMessages.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Recovery context</p>
              {recovery.recentMessages.map((message) => (
                <p key={message} className="text-xs text-muted-foreground">
                  {message}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant={conversation.isPinned ? "default" : "outline"}
            onClick={() => onUpdate({ isPinned: !conversation.isPinned })}
          >
            {conversation.isPinned ? "Pinned" : "Pin"}
          </Button>
          <Button
            variant="outline"
            onClick={() => onUpdate({ isArchived: !conversation.isArchived })}
          >
            {conversation.isArchived ? "Restore" : "Archive"}
          </Button>
        </div>
      </div>
    </aside>
  );
}
