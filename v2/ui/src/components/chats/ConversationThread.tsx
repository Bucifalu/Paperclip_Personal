import type { Agent, Conversation, ConversationMessage } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { groupConversationMessages } from "@/lib/conversation-thread";
import type { ConversationEntityLink } from "@/api/conversations";

interface ConversationThreadProps {
  conversation: Conversation;
  messages: ConversationMessage[];
  agents: Map<string, Agent>;
  links?: ConversationEntityLink[];
  onCreateTask?: (messageId: string) => void;
  onSaveToMemory?: (messageId: string) => void;
  actionMessageId?: string | null;
}

export function ConversationThread({
  conversation,
  messages,
  agents,
  links = [],
  onCreateTask,
  onSaveToMemory,
  actionMessageId = null,
}: ConversationThreadProps) {
  const groups = groupConversationMessages(messages);
  const linksByMessageId = new Map<string, ConversationEntityLink[]>();
  for (const link of links) {
    const existing = linksByMessageId.get(link.messageId);
    if (existing) existing.push(link);
    else linksByMessageId.set(link.messageId, [link]);
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <div className="border-b border-border pb-4">
          <h1 className="text-lg font-semibold">{conversation.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Chatting with {agents.get(conversation.agentId)?.name ?? "Unknown agent"}
          </p>
        </div>

        {groups.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground">
            No messages yet. Start the thread below.
          </div>
        ) : (
          groups.map((group) => {
            const isOwner = group.role === "user";
            const label = isOwner ? "You" : (agents.get(group.agentId)?.name ?? group.role);
            return (
              <section
                key={group.messageIds.join(":")}
                className={`flex flex-col gap-2 ${isOwner ? "items-end" : "items-start"}`}
              >
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </span>
                {group.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                      isOwner
                        ? "bg-foreground text-background"
                        : "border border-border bg-card text-card-foreground"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {onCreateTask && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          disabled={actionMessageId === message.id}
                          onClick={() => onCreateTask(message.id)}
                        >
                          Create task
                        </Button>
                      )}
                      {onSaveToMemory && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          disabled={actionMessageId === message.id}
                          onClick={() => onSaveToMemory(message.id)}
                        >
                          Save to memory
                        </Button>
                      )}
                    </div>
                    {(linksByMessageId.get(message.id) ?? []).length > 0 && (
                      <div className="mt-3 space-y-1 border-t border-border/60 pt-3 text-xs">
                        {(linksByMessageId.get(message.id) ?? []).map((link) => (
                          <div key={link.id} className="text-muted-foreground">
                            {link.linkType === "task"
                              ? `Task: ${link.task?.title ?? link.taskId ?? "Linked"}`
                              : `Memory: ${link.memory?.title ?? link.memoryItemId ?? "Saved"}`}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
