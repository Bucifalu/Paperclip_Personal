import { z } from "zod";
import { notFound, unprocessable } from "../errors.js";
import type { SpecialistInput, SpecialistOutput } from "./delegations.js";
import { createV3ProjectService } from "./v3-projects.js";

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

export interface CreateAgentChatServiceOptions {
  executeSpecialist?: (input: SpecialistInput) => Promise<SpecialistOutput> | SpecialistOutput;
  v3ProjectService?: Pick<ReturnType<typeof createV3ProjectService>, "persistLeaderTask">;
  now?: () => Date;
}

const createChatSchema = z
  .object({
    companyId: z.string().trim().min(1),
    userId: z.string().trim().min(1),
    specialist: z.string().trim().min(1),
    activeProjectId: z.string().trim().min(1).optional(),
  })
  .strict();

const sendMessageSchema = z
  .object({
    message: z.string().trim().min(1),
  })
  .strict();

const promoteMessageSchema = z
  .object({
    messageId: z.string().trim().min(1),
    title: z.string().trim().min(1),
    priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  })
  .strict();

const specialistArtifactSchema = z
  .object({
    type: z.string().trim().min(1),
    title: z.string().trim().min(1),
    body: z.string().trim().min(1),
  })
  .strict();

const specialistOutputSchema = z.discriminatedUnion("status", [
  z
    .object({
      status: z.literal("completed"),
      summary: z.string().trim().min(1),
      artifact: specialistArtifactSchema.optional(),
      blocker: z.string().trim().min(1).optional(),
      recommendedNextStep: z.string().trim().min(1).optional(),
    })
    .strict(),
  z
    .object({
      status: z.literal("blocked"),
      summary: z.string().trim().min(1),
      artifact: specialistArtifactSchema.optional(),
      blocker: z.string().trim().min(1),
      recommendedNextStep: z.string().trim().min(1).optional(),
    })
    .strict(),
  z
    .object({
      status: z.literal("failed"),
      summary: z.string().trim().min(1),
      artifact: specialistArtifactSchema.optional(),
      blocker: z.string().trim().min(1).optional(),
      recommendedNextStep: z.string().trim().min(1).optional(),
    })
    .strict(),
]);

function cloneChat(chat: AgentChatRecord): AgentChatRecord {
  return {
    ...chat,
    messages: chat.messages.map((message) => ({ ...message, artifact: message.artifact ? { ...message.artifact } : undefined })),
  };
}

function buildAssistantContent(output: SpecialistOutput): string {
  const parts = [output.summary];
  if (output.artifact) {
    parts.push(`Artifact: ${output.artifact.title}`);
  }
  if (output.blocker) {
    parts.push(`Blocker: ${output.blocker}`);
  }
  if (output.recommendedNextStep) {
    parts.push(`Next step: ${output.recommendedNextStep}`);
  }
  return parts.join("\n\n");
}

function normalizeSpecialistOutput(rawOutput: unknown): SpecialistOutput {
  const parsed = specialistOutputSchema.safeParse(rawOutput);
  if (parsed.success) {
    return parsed.data;
  }

  return {
    status: "failed",
    summary: "The specialist returned an invalid result, so the direct chat stayed safe.",
    blocker: parsed.error.issues[0]?.message,
    recommendedNextStep: "Retry the chat turn with a tighter direct brief.",
  };
}

function createDefaultSpecialistOutput(input: SpecialistInput): SpecialistOutput {
  if (input.specialist !== "research") {
    return {
      status: "blocked",
      summary: `No direct specialist chat path is configured for ${input.specialist}.`,
      blocker: `Unsupported specialist: ${input.specialist}.`,
      recommendedNextStep: "Use the Leader path until this specialist is supported directly.",
    };
  }

  return {
    status: "completed",
    summary: `Completed a direct research pass for ${input.goal}.`,
    artifact: {
      type: input.expectedArtifactType,
      title: `Direct research result: ${input.goal}`,
      body: `# Direct research\n\n${input.goal}`,
    },
    recommendedNextStep: "Promote the strongest result into a project task if it should persist.",
  };
}

export function createAgentChatService(options: CreateAgentChatServiceOptions = {}) {
  const executeSpecialist = options.executeSpecialist ?? createDefaultSpecialistOutput;
  const v3ProjectService = options.v3ProjectService;
  const now = options.now ?? (() => new Date());
  const chats = new Map<string, AgentChatRecord>();
  let chatCounter = 0;
  let messageCounter = 0;

  function nextChatId() {
    chatCounter += 1;
    return `agent-chat-${chatCounter}`;
  }

  function nextMessageId() {
    messageCounter += 1;
    return `agent-chat-message-${messageCounter}`;
  }

  function getChatOrThrow(chatId: string): AgentChatRecord {
    const chat = chats.get(chatId);
    if (!chat) {
      throw notFound("Agent chat not found");
    }
    return chat;
  }

  return {
    async createChat(input: {
      companyId: string;
      userId: string;
      specialist: string;
      activeProjectId?: string;
    }): Promise<AgentChatRecord> {
      const parsed = createChatSchema.parse(input);
      const timestamp = now().toISOString();
      const chat: AgentChatRecord = {
        id: nextChatId(),
        companyId: parsed.companyId,
        userId: parsed.userId,
        specialist: parsed.specialist,
        activeProjectId: parsed.activeProjectId,
        createdAt: timestamp,
        updatedAt: timestamp,
        messages: [],
      };
      chats.set(chat.id, chat);
      return cloneChat(chat);
    },

    getChat(chatId: string): AgentChatRecord {
      return cloneChat(getChatOrThrow(chatId));
    },

    async sendMessage(chatId: string, input: { message: string }): Promise<AgentChatTurn> {
      const chat = getChatOrThrow(chatId);
      const parsed = sendMessageSchema.parse(input);
      const timestamp = now().toISOString();

      const userMessage: AgentChatMessage = {
        id: nextMessageId(),
        role: "user",
        content: parsed.message,
        createdAt: timestamp,
      };

      const specialistInput: SpecialistInput = {
        specialist: chat.specialist,
        goal: parsed.message,
        expectedArtifactType: "report",
        constraints: {
          runtime: "codex",
          internetAllowed: true,
          reviewRequiredForSensitiveActions: true,
          usagePreference: "low",
        },
      };

      const specialistOutput = normalizeSpecialistOutput(await executeSpecialist(specialistInput));
      const assistantMessage: AgentChatMessage = {
        id: nextMessageId(),
        role: "assistant",
        content: buildAssistantContent(specialistOutput),
        createdAt: now().toISOString(),
        artifact: specialistOutput.artifact ? { ...specialistOutput.artifact } : undefined,
        recommendedNextStep: specialistOutput.recommendedNextStep,
      };

      chat.messages.push(userMessage, assistantMessage);
      chat.updatedAt = assistantMessage.createdAt;

      return {
        chat: cloneChat(chat),
        userMessage: { ...userMessage },
        assistantMessage: { ...assistantMessage, artifact: assistantMessage.artifact ? { ...assistantMessage.artifact } : undefined },
      };
    },

    async promoteMessageToTask(
      chatId: string,
      input: { messageId: string; title: string; priority?: "low" | "medium" | "high" },
    ): Promise<AgentChatPromotionResult> {
      if (!v3ProjectService) {
        throw unprocessable("Task promotion requires the V3 project persistence service");
      }

      const chat = getChatOrThrow(chatId);
      const parsed = promoteMessageSchema.parse(input);
      const sourceMessage = chat.messages.find((message) => message.id === parsed.messageId);
      if (!sourceMessage) {
        throw notFound("Chat message not found");
      }

      const result = await v3ProjectService.persistLeaderTask({
        companyId: chat.companyId,
        userId: chat.userId,
        activeProjectId: chat.activeProjectId,
        decision: {
          action: "create_or_update_task",
          user_response: "Promoted direct specialist output into project work.",
          reasoning: "Useful direct specialist output should persist as durable work.",
          requires_review: false,
          effects: {
            task: {
              mode: "create",
              project_ref: "active",
              title: parsed.title,
              description: sourceMessage.artifact?.body ?? sourceMessage.content,
              priority: parsed.priority,
            },
          },
        },
      });

      return {
        chat: cloneChat(chat),
        sourceMessage: { ...sourceMessage, artifact: sourceMessage.artifact ? { ...sourceMessage.artifact } : undefined },
        ...result,
      };
    },
  };
}
