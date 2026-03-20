import { z } from "zod";

export const conversationMessageRoleSchema = z.enum(["user", "agent", "system", "delegation"]);
export const conversationLinkTypeSchema = z.enum(["memory", "task"]);

export const createConversationSchema = z.object({
  agentId: z.string().uuid(),
  areaId: z.string().uuid().optional().nullable(),
  projectId: z.string().uuid().optional().nullable(),
  taskId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(1).max(160).optional().nullable(),
});

export type CreateConversation = z.infer<typeof createConversationSchema>;

export const updateConversationSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  isPinned: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});

export type UpdateConversation = z.infer<typeof updateConversationSchema>;

export const sendConversationMessageSchema = z.object({
  content: z.string().trim().min(1),
  metadata: z.record(z.unknown()).optional().nullable(),
});

export type SendConversationMessage = z.infer<typeof sendConversationMessageSchema>;
