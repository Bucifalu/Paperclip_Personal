import { api } from "./client";

export interface AgentChatMessageArtifact {
  type: string;
  title: string;
  body: string;
}

export interface AgentChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  artifact?: AgentChatMessageArtifact;
  recommendedNextStep?: string;
}

export interface AgentChatRecord {
  id: string;
  companyId: string;
  userId: string;
  specialist: string;
  activeProjectId?: string;
  createdAt: string;
  updatedAt: string;
  messages: AgentChatMessage[];
}

export interface AgentChatTurn {
  chat: AgentChatRecord;
  userMessage: AgentChatMessage;
  assistantMessage: AgentChatMessage;
}

export interface AgentChatPromotionResult {
  chat: AgentChatRecord;
  sourceMessage: AgentChatMessage;
  project: {
    id: string;
    companyId: string;
    name: string;
    status: string;
  };
  task: {
    id: string;
    companyId: string;
    projectId: string | null;
    title: string;
    description?: string | null;
    status: string;
    priority: string;
  };
  createdProject: boolean;
  createdTask: boolean;
}

export const agentChatsApi = {
  create: (body: { companyId: string; specialist: string; activeProjectId?: string }) =>
    api.post<AgentChatRecord>("/agent-chats", body),
  sendMessage: (chatId: string, body: { message: string }) =>
    api.post<AgentChatTurn>(`/agent-chats/${encodeURIComponent(chatId)}/messages`, body),
  promoteToTask: (
    chatId: string,
    body: { messageId: string; title: string; priority?: "low" | "medium" | "high" },
  ) => api.post<AgentChatPromotionResult>(`/agent-chats/${encodeURIComponent(chatId)}/promote/task`, body),
};
