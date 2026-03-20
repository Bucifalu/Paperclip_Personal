import type { LeaderOutput } from "@paperclipai/shared";
import { api } from "./client";

export interface LeaderMessageInput {
  message: string;
  interactionMode?: "leader_chat";
  activeProjectId?: string;
  activeConversationId?: string;
}

export const leaderApi = {
  sendMessage: (body: LeaderMessageInput) =>
    api.post<LeaderOutput>("/leader", {
      interactionMode: "leader_chat",
      ...body,
    }),
};
