import { Router } from "express";
import type { Db } from "@paperclipai/db";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { logActivity } from "../services/index.js";
import { createV3ProjectService } from "../services/v3-projects.js";
import { assertBoard, assertCompanyAccess, getActorInfo } from "./authz.js";

const persistLeaderTaskSchema = z
  .object({
    companyId: z.string().trim().min(1),
    activeProjectId: z.string().trim().min(1).optional(),
    decision: z.unknown(),
  })
  .strict();

export function v3ProjectRoutes(
  db: Db,
  options?: {
    service?: ReturnType<typeof createV3ProjectService>;
    logActivityFn?: typeof logActivity;
  },
) {
  const router = Router();
  const service = options?.service ?? createV3ProjectService({ db });
  const logActivityFn = options?.logActivityFn ?? logActivity;

  router.post(
    "/v3/projects/leader-task",
    validate(persistLeaderTaskSchema),
    async (req, res) => {
      assertBoard(req);
      assertCompanyAccess(req, req.body.companyId);

      const result = await service.persistLeaderTask({
        companyId: req.body.companyId,
        userId: req.actor.userId,
        activeProjectId: req.body.activeProjectId,
        decision: req.body.decision,
      });

      const actor = getActorInfo(req);
      await logActivityFn(db, {
        companyId: result.project.companyId,
        actorType: actor.actorType,
        actorId: actor.actorId,
        agentId: actor.agentId,
        runId: actor.runId,
        action: result.createdTask ? "v3.task_persisted" : "v3.task_updated",
        entityType: "project",
        entityId: result.project.id,
        details: {
          projectId: result.project.id,
          taskId: result.task.id,
          createdProject: result.createdProject,
          createdTask: result.createdTask,
        },
      });

      res.json(result);
    },
  );

  return router;
}
