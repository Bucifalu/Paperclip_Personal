import { useMemo } from "react";
import type { Agent, Conversation } from "@paperclipai/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pin, Plus, Search } from "lucide-react";
import type { SearchableConversation } from "@/lib/conversation-search";

interface ConversationSidebarProps {
  conversations: SearchableConversation[];
  selectedId: string | null;
  agents: Map<string, Agent>;
  isLoading?: boolean;
  searchQuery: string;
  includeArchived: boolean;
  onSearchChange: (value: string) => void;
  onToggleArchived: () => void;
  onSelect: (id: string) => void;
  onNewChat: (agentId: string) => void;
  onUpdate: (id: string, data: Record<string, unknown>) => void;
}

export function ConversationSidebar({
  conversations,
  selectedId,
  agents,
  isLoading = false,
  searchQuery,
  includeArchived,
  onSearchChange,
  onToggleArchived,
  onSelect,
  onNewChat,
  onUpdate,
}: ConversationSidebarProps) {
  const firstAgentId = useMemo(() => agents.values().next().value?.id as string | undefined, [agents]);

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-border bg-background">
      <div className="border-b border-border p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Past chats</h2>
            <p className="text-xs text-muted-foreground">Direct threads with your agents.</p>
          </div>
          <Button
            size="sm"
            onClick={() => firstAgentId && onNewChat(firstAgentId)}
            disabled={!firstAgentId}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            New chat
          </Button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search chats"
            className="pl-9 text-sm"
          />
        </div>
        <div className="mt-3">
          <Button variant="outline" size="sm" className="w-full" onClick={onToggleArchived}>
            {includeArchived ? "Hide archived" : "Show archived"}
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-sm text-muted-foreground">Loading chats...</div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">No chats yet.</div>
        ) : (
          <div className="p-2">
            {conversations.map((conversation) => {
              const agent = agents.get(conversation.agentId);
              const isSelected = conversation.id === selectedId;
              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelect(conversation.id)}
                  className={`mb-1 flex w-full flex-col rounded-lg border px-3 py-3 text-left transition-colors ${
                    isSelected
                      ? "border-foreground/20 bg-accent"
                      : "border-transparent hover:border-border hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{conversation.title}</span>
                    <button
                      type="button"
                      aria-label={conversation.isPinned ? "Unpin chat" : "Pin chat"}
                      className={`rounded p-1 ${conversation.isPinned ? "text-foreground" : "text-muted-foreground"}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onUpdate(conversation.id, { isPinned: !conversation.isPinned });
                      }}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="mt-1 text-xs text-muted-foreground">
                    {agent?.name ?? "Unknown agent"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
