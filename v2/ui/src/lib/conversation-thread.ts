import type { Conversation, ConversationMessage, ConversationMessageRole } from "@paperclipai/shared";

export interface MessageGroup {
  role: ConversationMessageRole;
  agentId: string;
  messages: ConversationMessage[];
  messageIds: string[];
}

/**
 * Sort conversations: pinned first, then by updatedAt descending within each group.
 */
export function sortConversations(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

/**
 * Group consecutive messages by the current speaker.
 */
export function groupConversationMessages(messages: ConversationMessage[]): MessageGroup[] {
  if (messages.length === 0) return [];

  const sorted = [...messages].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const groups: MessageGroup[] = [];
  let current: MessageGroup = {
    role: sorted[0].role,
    agentId: sorted[0].agentId,
    messages: [sorted[0]],
    messageIds: [sorted[0].id],
  };

  for (let i = 1; i < sorted.length; i++) {
    const message = sorted[i]!;
    if (message.role === current.role && message.agentId === current.agentId) {
      current.messages.push(message);
      current.messageIds.push(message.id);
    } else {
      groups.push(current);
      current = {
        role: message.role,
        agentId: message.agentId,
        messages: [message],
        messageIds: [message.id],
      };
    }
  }
  groups.push(current);
  return groups;
}

/**
 * Guard: can the user submit this message content?
 */
export function canSubmitConversationMessage(content: string): boolean {
  return content.trim().length > 0;
}

export const groupMessagesByRole = groupConversationMessages;
export const canSubmitMessage = canSubmitConversationMessage;
