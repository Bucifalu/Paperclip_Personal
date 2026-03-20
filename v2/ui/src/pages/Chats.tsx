import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "@/lib/router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare } from "lucide-react";
import { conversationsApi } from "../api/conversations";
import { agentsApi } from "../api/agents";
import { useCompany } from "../context/CompanyContext";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { EmptyState } from "../components/EmptyState";
import { ConversationSidebar } from "../components/chats/ConversationSidebar";
import { ConversationThread } from "../components/chats/ConversationThread";
import { ConversationComposer } from "../components/chats/ConversationComposer";
import { ConversationMetaPanel } from "../components/chats/ConversationMetaPanel";
import { queryKeys } from "../lib/queryKeys";
import { filterConversationList } from "../lib/conversation-search";
import type { Conversation } from "@paperclipai/shared";

export function Chats() {
  const { selectedCompanyId } = useCompany();
  const { setBreadcrumbs } = useBreadcrumbs();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("id");
  const [searchQuery, setSearchQuery] = useState("");
  const [includeArchived, setIncludeArchived] = useState(false);

  useEffect(() => {
    setBreadcrumbs([{ label: "Chats" }]);
  }, [setBreadcrumbs]);

  const { data: conversations, isLoading } = useQuery({
    queryKey: [...queryKeys.conversations.list(selectedCompanyId!), searchQuery, includeArchived],
    queryFn: () => conversationsApi.list(selectedCompanyId!, { q: searchQuery, includeArchived }),
    enabled: !!selectedCompanyId,
  });

  const { data: agents } = useQuery({
    queryKey: queryKeys.agents.list(selectedCompanyId!),
    queryFn: () => agentsApi.list(selectedCompanyId!),
    enabled: !!selectedCompanyId,
  });

  const { data: detail } = useQuery({
    queryKey: queryKeys.conversations.detail(selectedId!),
    queryFn: () => conversationsApi.get(selectedId!),
    enabled: !!selectedId,
  });

  const sorted = filterConversationList(conversations ?? [], {
    query: searchQuery,
    includeArchived,
  });

  const selectConversation = useCallback(
    (id: string) => {
      setSearchParams({ id });
    },
    [setSearchParams],
  );

  const createConversation = useMutation({
    mutationFn: (data: { agentId: string; title?: string }) =>
      conversationsApi.create(selectedCompanyId!, data),
    onSuccess: (created: Conversation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.list(selectedCompanyId!) });
      selectConversation(created.id);
    },
  });

  const updateConversation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      conversationsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.list(selectedCompanyId!) });
      if (selectedId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(selectedId) });
      }
    },
  });

  const sendMessage = useMutation({
    mutationFn: (data: { content: string }) =>
      conversationsApi.sendMessage(selectedId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(selectedId!) });
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.list(selectedCompanyId!) });
    },
  });

  const createTaskFromMessage = useMutation({
    mutationFn: (messageId: string) => conversationsApi.createTaskFromMessage(selectedId!, messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(selectedId!) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.list(selectedCompanyId!) });
    },
  });

  const saveMessageToMemory = useMutation({
    mutationFn: (messageId: string) => conversationsApi.saveMessageToMemory(selectedId!, messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(selectedId!) });
    },
  });

  if (!selectedCompanyId) {
    return <EmptyState icon={MessageSquare} message="Select a workspace to view chats." />;
  }

  const agentMap = new Map((agents ?? []).map((a) => [a.id, a]));

  return (
    <div className="flex h-full min-h-0">
      <ConversationSidebar
        conversations={sorted}
        selectedId={selectedId}
        agents={agentMap}
        isLoading={isLoading}
        searchQuery={searchQuery}
        includeArchived={includeArchived}
        onSearchChange={setSearchQuery}
        onToggleArchived={() => setIncludeArchived((value) => !value)}
        onSelect={selectConversation}
        onNewChat={(agentId) => createConversation.mutate({ agentId })}
        onUpdate={(id, data) => updateConversation.mutate({ id, data })}
      />

      <div className="flex flex-1 flex-col min-w-0">
        {detail ? (
          <>
            <ConversationThread
              conversation={detail}
              messages={detail.messages ?? []}
              agents={agentMap}
              links={detail.links ?? []}
              actionMessageId={
                createTaskFromMessage.isPending
                  ? createTaskFromMessage.variables ?? null
                  : saveMessageToMemory.isPending
                    ? saveMessageToMemory.variables ?? null
                    : null
              }
              onCreateTask={(messageId) => createTaskFromMessage.mutate(messageId)}
              onSaveToMemory={(messageId) => saveMessageToMemory.mutate(messageId)}
            />
            <ConversationComposer
              onSend={(content) => sendMessage.mutate({ content })}
              isSending={sendMessage.isPending}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              {isLoading ? "Loading chats…" : "Select a chat or start a new one"}
            </p>
          </div>
        )}
      </div>

      {detail && (
        <ConversationMetaPanel
          conversation={detail}
          messages={detail.messages ?? []}
          agent={agentMap.get(detail.agentId)}
          onUpdate={(data) => updateConversation.mutate({ id: detail.id, data })}
        />
      )}
    </div>
  );
}
