import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { canSubmitConversationMessage } from "@/lib/conversation-thread";

interface ConversationComposerProps {
  onSend: (content: string) => void | Promise<void>;
  isSending?: boolean;
}

export function ConversationComposer({ onSend, isSending = false }: ConversationComposerProps) {
  const [content, setContent] = useState("");

  async function handleSend() {
    const trimmed = content.trim();
    if (!canSubmitConversationMessage(trimmed) || isSending) return;
    await onSend(trimmed);
    setContent("");
  }

  return (
    <div className="border-t border-border bg-background px-6 py-4">
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        <Textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Message this agent..."
          className="min-h-24 resize-none"
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              void handleSend();
            }
          }}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">Send with Ctrl/Cmd + Enter.</p>
          <Button onClick={() => void handleSend()} disabled={!canSubmitConversationMessage(content) || isSending}>
            {isSending ? "Sending..." : "Send"}
          </Button>
        </div>
      </div>
    </div>
  );
}
