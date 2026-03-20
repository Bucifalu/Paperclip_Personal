import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { createConversationSchema, sendConversationMessageSchema, updateConversationSchema } from "@paperclipai/shared";
import { validate } from "../middleware/validate.js";
import { conversationService, heartbeatService, issueService, logActivity, memoryService } from "../services/index.js";
import { assertCompanyAccess, getActorInfo } from "./authz.js";

function summarizeMessageTitle(content: string, maxLength = 160) {
  const normalized = content.replace(/\s+/g, " ").trim();
  return normalized.length <= maxLength ? normalized : normalized.slice(0, maxLength);
}

export function conversationRoutes(db: Db) {
  const router = Router();
  const svc = conversationService(db);
  const heartbeat = heartbeatService(db);
  const issuesSvc = issueService(db);
  const memories = memoryService(db);

  router.get("/workspaces/:workspaceId/conversations", async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);
    const result = await svc.list(workspaceId, {
      q: typeof req.query.q === "string" ? req.query.q : undefined,
      includeArchived: req.query.includeArchived === "true",
    });
    res.json(result);
  });

  router.post("/workspaces/:workspaceId/conversations", validate(createConversationSchema), async (req, res) => {
    const workspaceId = req.params.workspaceId as string;
    assertCompanyAccess(req, workspaceId);

    const conversation = await svc.create(workspaceId, req.body);
    const actor = getActorInfo(req);
    await logActivity(db, {
      companyId: workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "conversation.created",
      entityType: "conversation",
      entityId: conversation.id,
      details: {
        title: conversation.title,
        agentId: conversation.agentId,
      },
    });

    res.status(201).json(conversation);
  });

  router.get("/conversations/:id", async (req, res) => {
    const id = req.params.id as string;
    const conversation = await svc.getById(id);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    assertCompanyAccess(req, conversation.workspaceId);
    res.json(conversation);
  });

  router.patch("/conversations/:id", validate(updateConversationSchema), async (req, res) => {
    const id = req.params.id as string;
    const existing = await svc.getById(id);
    if (!existing) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    assertCompanyAccess(req, existing.workspaceId);

    const conversation = await svc.update(id, req.body);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }

    const actor = getActorInfo(req);
    const activityBase = {
      companyId: conversation.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      entityType: "conversation",
      entityId: conversation.id,
    } as const;

    if (req.body.title !== undefined && req.body.title !== existing.title) {
      await logActivity(db, {
        ...activityBase,
        action: "conversation.renamed",
        details: { title: conversation.title },
      });
    }
    if (req.body.isPinned !== undefined && req.body.isPinned !== existing.isPinned) {
      await logActivity(db, {
        ...activityBase,
        action: req.body.isPinned ? "conversation.pinned" : "conversation.unpinned",
      });
    }
    if (req.body.isArchived !== undefined && req.body.isArchived !== existing.isArchived) {
      await logActivity(db, {
        ...activityBase,
        action: req.body.isArchived ? "conversation.archived" : "conversation.unarchived",
      });
    }

    res.json(conversation);
  });

  router.post("/conversations/:id/messages", validate(sendConversationMessageSchema), async (req, res) => {
    const id = req.params.id as string;
    const conversation = await svc.getById(id);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    assertCompanyAccess(req, conversation.workspaceId);

    const actor = getActorInfo(req);
    const userMessage = await svc.addMessage(id, {
      role: "user",
      content: req.body.content,
      metadata: req.body.metadata ?? null,
    });
    const run = await heartbeat.wakeupConversation(
      {
        id: conversation.id,
        workspaceId: conversation.workspaceId,
        agentId: conversation.agentId,
      },
      userMessage.id,
      {
        actorType: actor.actorType,
        actorId: actor.actorId,
      },
    );
    const reply = await svc.addMessage(id, {
      role: "agent",
      content: "Queued for agent response.",
      runId: run?.id ?? null,
      metadata: run ? { status: run.status } : { status: "skipped" },
    });
    await svc.refreshSummary(id);

    res.status(201).json({
      userMessage,
      reply,
      runId: run?.id ?? null,
    });
  });

  router.post("/conversations/:id/messages/:messageId/task", async (req, res) => {
    const id = req.params.id as string;
    const messageId = req.params.messageId as string;
    const conversation = await svc.getById(id);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    assertCompanyAccess(req, conversation.workspaceId);
    const message = (conversation.messages ?? []).find((entry) => entry.id === messageId);
    if (!message) {
      res.status(404).json({ error: "Conversation message not found" });
      return;
    }

    const actor = getActorInfo(req);
    const task = await issuesSvc.create(conversation.workspaceId, {
      title: summarizeMessageTitle(message.content),
      description: `Created from chat "${conversation.title}"\n\n${message.content}`,
      createdByAgentId: actor.agentId,
      createdByUserId: actor.actorType === "user" ? actor.actorId : null,
    });
    const link = await svc.createLink(id, messageId, {
      linkType: "task",
      taskId: task.id,
    });
    await logActivity(db, {
      companyId: conversation.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "conversation.task_linked",
      entityType: "conversation",
      entityId: conversation.id,
      details: { messageId, taskId: task.id },
    });

    res.status(201).json({ task, link });
  });

  router.post("/conversations/:id/messages/:messageId/memory", async (req, res) => {
    const id = req.params.id as string;
    const messageId = req.params.messageId as string;
    const conversation = await svc.getById(id);
    if (!conversation) {
      res.status(404).json({ error: "Conversation not found" });
      return;
    }
    assertCompanyAccess(req, conversation.workspaceId);
    const message = (conversation.messages ?? []).find((entry) => entry.id === messageId);
    if (!message) {
      res.status(404).json({ error: "Conversation message not found" });
      return;
    }

    const actor = getActorInfo(req);
    const memory = await memories.create(conversation.workspaceId, {
      title: summarizeMessageTitle(message.content),
      content: message.content,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      sourceConversationId: conversation.id,
      sourceMessageId: message.id,
    });
    const link = await svc.createLink(id, messageId, {
      linkType: "memory",
      memoryItemId: memory.id,
    });
    await logActivity(db, {
      companyId: conversation.workspaceId,
      actorType: actor.actorType,
      actorId: actor.actorId,
      agentId: actor.agentId,
      runId: actor.runId,
      action: "conversation.memory_linked",
      entityType: "conversation",
      entityId: conversation.id,
      details: { messageId, memoryItemId: memory.id },
    });

    res.status(201).json({ memory, link });
  });

  return router;
}
