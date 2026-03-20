import type { ConversationMessage } from "@paperclipai/shared";

function labelForRole(role: ConversationMessage["role"]) {
  return role === "user" ? "You" : "Agent";
}

export function buildConversationRecoveryPreview(input: {
  latestSummary: string | null | undefined;
  messages: ConversationMessage[];
  recentMessageCount?: number;
}) {
  const recentMessageCount = input.recentMessageCount ?? 3;
  const recentMessages = [...input.messages]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .slice(-recentMessageCount)
    .map((message) => `${labelForRole(message.role)}: ${message.content}`);

  return {
    summary: input.latestSummary ?? "No saved summary yet.",
    recentMessages,
    replayMode: "summary_plus_recent" as const,
  };
}
