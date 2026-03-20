import type { Conversation, ConversationMessage } from "@paperclipai/shared";
import { api } from "./client";
import type { SearchableConversation } from "@/lib/conversation-search";

export interface ConversationEntityLink {
  id: string;
  conversationId: string;
  messageId: string;
  workspaceId: string;
  linkType: "task" | "memory";
  taskId?: string | null;
  memoryItemId?: string | null;
  task?: { id: string; title: string } | null;
  memory?: { id: string; title: string; content: string | null } | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ConversationDetail extends SearchableConversation {
  messages: ConversationMessage[];
  links?: ConversationEntityLink[];
}

export const conversationsApi = {
  list: (
    workspaceId: string,
    filters?: {
      q?: string;
      includeArchived?: boolean;
    },
  ) => {
    const params = new URLSearchParams();
    if (filters?.q) params.set("q", filters.q);
    if (filters?.includeArchived) params.set("includeArchived", "true");
    const qs = params.toString();
    return api.get<SearchableConversation[]>(`/workspaces/${workspaceId}/conversations${qs ? `?${qs}` : ""}`);
  },
  get: (id: string) =>
    api.get<ConversationDetail>(`/conversations/${id}`),
  create: (workspaceId: string, data: Record<string, unknown>) =>
    api.post<Conversation>(`/workspaces/${workspaceId}/conversations`, data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Conversation>(`/conversations/${id}`, data),
  sendMessage: (id: string, data: { content: string; metadata?: Record<string, unknown> | null }) =>
    api.post<{
      userMessage: ConversationMessage;
      reply: ConversationMessage;
      runId: string | null;
    }>(`/conversations/${id}/messages`, data),
  createTaskFromMessage: (id: string, messageId: string) =>
    api.post<{
      task: { id: string; title: string };
      link: ConversationEntityLink;
    }>(`/conversations/${id}/messages/${messageId}/task`, {}),
  saveMessageToMemory: (id: string, messageId: string) =>
    api.post<{
      memory: { id: string; title: string; content: string | null };
      link: ConversationEntityLink;
    }>(`/conversations/${id}/messages/${messageId}/memory`, {}),
};
