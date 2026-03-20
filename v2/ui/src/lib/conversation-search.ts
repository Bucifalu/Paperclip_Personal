import type { Conversation } from "@paperclipai/shared";
import { sortConversations } from "./conversation-thread";

export type SearchableConversation = Conversation & {
  latestSummary?: string | null;
};

export function filterConversationList(
  conversations: SearchableConversation[],
  options?: {
    query?: string;
    includeArchived?: boolean;
  },
) {
  const normalizedQuery = options?.query?.trim().toLowerCase() ?? "";
  const includeArchived = options?.includeArchived ?? false;

  const filtered = conversations.filter((conversation) => {
    if (!includeArchived && conversation.isArchived) return false;
    if (!normalizedQuery) return true;

    const title = conversation.title.toLowerCase();
    const summary = conversation.latestSummary?.toLowerCase() ?? "";
    return title.includes(normalizedQuery) || summary.includes(normalizedQuery);
  });

  return sortConversations(filtered);
}
