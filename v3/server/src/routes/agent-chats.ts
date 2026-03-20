import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { logActivity } from "../services/index.js";
import { createAgentChatService } from "../services/agent-chats.js";
import { createV3ProjectService } from "../services/v3-projects.js";
import { assertBoard, assertCompanyAccess, getActorInfo } from "./authz.js";

const createAgentChatSchema = z
  .object({
    companyId: z.string().trim().min(1),
    specialist: z.string().trim().min(1),
    activeProjectId: z.string().trim().min(1).optional(),
  })
  .strict();

const sendAgentChatMessageSchema = z
  .object({
    message: z.string().trim().min(1),
  })
  .strict();

const promoteAgentChatMessageSchema = z
  .object({
    messageId: z.string().trim().min(1),
    title: z.string().trim().min(1),
    priority: z.enum(["low", "medium", "high"]).optional(),
  })
  .strict();

export function agentChatRoutes(
  db: Db,
  options?: {
    service?: ReturnType<typeof createAgentChatService>;
    logActivityFn?: typeof logActivity;
  },
) {
  const router = Router();
  const service =
    options?.service ?? createAgentChatService({ v3ProjectService: createV3ProjectService({ db }) });
  const logActivityFn = options?.logActivityFn ?? logActivity;

  router.post("/agent-chats", validate(createAgentChatSchema), async (req, res) => {
    assertBoard(req);
    assertCompanyAccess(req, req.body.companyId);

    const chat = await service.createChat({
      companyId: req.body.companyId,
      userId: req.actor.userId ?? "board-user",
      specialist: req.body.specialist,
      activeProjectId: req.body.activeProjectId,
    });

    const actor = getActorInfo(req);
    await logActivityFn(db, {
      companyId: chat.companyId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "agent_chat.created",
      entityType: "agent_chat",
      entityId: chat.id,
      details: {
        specialist: chat.specialist,
        activeProjectId: chat.activeProjectId ?? null,
      },
    });

    res.status(201).json(chat);
  });

  router.post("/agent-chats/:id/messages", validate(sendAgentChatMessageSchema), async (req, res) => {
    assertBoard(req);
    const chatId = req.params.id as string;
    const turn = await service.sendMessage(chatId, {
      message: req.body.message,
    });
    assertCompanyAccess(req, turn.chat.companyId);

    const actor = getActorInfo(req);
    await logActivityFn(db, {
      companyId: turn.chat.companyId,
      actorType: actor.actorType,
      actorId: actor.actorId,
        agentId: actor.agentId,
        runId: actor.runId,
        action: "agent_chat.message_sent",
        entityType: "agent_chat",
        entityId: chatId,
        details: {
          specialist: turn.chat.specialist,
          userMessageId: turn.userMessage.id,
        assistantMessageId: turn.assistantMessage.id,
      },
    });

    res.json(turn);
  });

  router.post(
    "/agent-chats/:id/promote/task",
    validate(promoteAgentChatMessageSchema),
    async (req, res) => {
      assertBoard(req);
      const chatId = req.params.id as string;
      const result = await service.promoteMessageToTask(chatId, req.body);
      assertCompanyAccess(req, result.project.companyId);

      const actor = getActorInfo(req);
      await logActivityFn(db, {
        companyId: result.project.companyId,
        actorType: actor.actorType,
        actorId: actor.actorId,
        agentId: actor.agentId,
        runId: actor.runId,
        action: "agent_chat.promoted_to_task",
        entityType: "agent_chat",
        entityId: chatId,
        details: {
          projectId: result.project.id,
          taskId: result.task.id,
          sourceMessageId: result.sourceMessage.id,
        },
      });

      res.json(result);
    },
  );

  return router;
}
