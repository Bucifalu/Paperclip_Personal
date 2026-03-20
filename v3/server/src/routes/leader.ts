import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { z } from "zod";
import { badRequest, forbidden } from "../errors.js";
import { validate } from "../middleware/validate.js";
import { LEADER_INTERACTION_MODES, leaderService } from "../services/leader.js";

const leaderRequestSchema = z
  .object({
    message: z.string().trim().min(1),
    interactionMode: z.enum(LEADER_INTERACTION_MODES).optional().default("leader_chat"),
    activeProjectId: z.string().trim().min(1).optional(),
    activeConversationId: z.string().trim().min(1).optional(),
  })
  .strict();

export function leaderRoutes(_db?: Db) {
  const router = Router();
  const leader = leaderService();

  router.post("/leader", validate(leaderRequestSchema), async (req, res) => {
    if (req.actor.type !== "board") {
      throw forbidden("Board authentication required");
    }

    if (req.body.interactionMode === "ui_action") {
      throw badRequest("ui_action should bypass the Leader endpoint");
    }

    const decision = await leader.decide({
      ...req.body,
      userId: req.actor.userId,
    });
    res.json(decision);
  });

  return router;
}
