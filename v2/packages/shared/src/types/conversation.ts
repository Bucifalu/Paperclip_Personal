export type ConversationMessageRole = "user" | "agent" | "system" | "delegation";
export type ConversationLinkType = "memory" | "task";

export interface Conversation {
  id: string;
  workspaceId: string;
  agentId: string;
  areaId: string | null;
  projectId: string | null;
  taskId: string | null;
  title: string;
  isPinned: boolean;
  isArchived: boolean;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  workspaceId: string;
  agentId: string;
  runId: string | null;
  role: ConversationMessageRole;
  content: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationSummary {
  id: string;
  conversationId: string;
  workspaceId: string;
  latestMessageId?: string | null;
  summary: string;
  messageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationMemoryLink {
  id: string;
  conversationId: string;
  messageId: string;
  workspaceId: string;
  linkType?: ConversationLinkType;
  taskId?: string | null;
  memoryItemId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
