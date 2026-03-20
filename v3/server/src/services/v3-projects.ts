import type { Db } from "@paperclipai/db";
import {
  safeParseLeaderOutput,
  type LeaderCreateOrUpdateTaskOutput,
  type LeaderTaskPriority,
} from "@paperclipai/shared";
import { notFound, unprocessable } from "../errors.js";
import { issueService } from "./issues.js";
import { projectService } from "./projects.js";

type MinimalProject = {
  id: string;
  companyId: string;
  name: string;
  status: string;
};

type MinimalIssue = {
  id: string;
  companyId: string;
  projectId: string | null;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
};

type ProjectResolverResult = {
  project: { id: string; companyId: string; urlKey?: string } | null;
  ambiguous: boolean;
};

interface ProjectFacade {
  getById(id: string): Promise<MinimalProject | null>;
  create(
    companyId: string,
    data: { name: string; description?: string | null; status: string },
  ): Promise<MinimalProject>;
  resolveByReference?(companyId: string, reference: string): Promise<ProjectResolverResult>;
}

interface IssueFacade {
  getById(id: string): Promise<MinimalIssue | null>;
  create(
    companyId: string,
    data: {
      projectId: string;
      title: string;
      description?: string | null;
      status: string;
      priority: string;
      createdByUserId?: string | null;
    },
  ): Promise<MinimalIssue>;
  update(
    id: string,
    data: {
      projectId?: string | null;
      title?: string;
      description?: string | null;
      priority?: string;
    },
  ): Promise<MinimalIssue | null>;
}

export interface PersistLeaderTaskResult {
  project: MinimalProject;
  task: MinimalIssue;
  createdProject: boolean;
  createdTask: boolean;
}

export function createV3ProjectService(options: {
  db?: Db;
  projects?: ProjectFacade;
  issues?: IssueFacade;
}) {
  const projectDeps = options.projects ?? (options.db ? projectService(options.db) : null);
  const issueDeps = options.issues ?? (options.db ? issueService(options.db) : null);

  if (!projectDeps || !issueDeps) {
    throw new Error("createV3ProjectService requires either db or explicit project/issue services");
  }
  const projects: ProjectFacade = projectDeps;
  const issues: IssueFacade = issueDeps;

  function parseTaskDecision(input: unknown): LeaderCreateOrUpdateTaskOutput {
    const parsed = safeParseLeaderOutput(input);
    if (!parsed.success) {
      throw unprocessable("Invalid Leader output", parsed.error.issues);
    }
    if (parsed.data.action !== "create_or_update_task") {
      throw unprocessable("Leader output must be create_or_update_task for V3 task persistence");
    }
    return parsed.data;
  }

  function deriveProjectName(title: string): string {
    const normalized = title.trim().replace(/[.?!]+$/, "");
    return normalized.length > 0 ? normalized : "Leader task";
  }

  function normalizePriority(priority?: LeaderTaskPriority): string {
    return priority ?? "medium";
  }

  async function resolveProject(input: {
    companyId: string;
    activeProjectId?: string;
    decision: LeaderCreateOrUpdateTaskOutput;
  }): Promise<{ project: MinimalProject; createdProject: boolean }> {
    const projectRef = input.decision.effects.task.project_ref.trim();

    if (projectRef === "active") {
      if (input.activeProjectId) {
        const activeProject = await projects.getById(input.activeProjectId);
        if (!activeProject || activeProject.companyId !== input.companyId) {
          throw notFound("Active project not found");
        }
        return { project: activeProject, createdProject: false };
      }

      const createdProject = await projects.create(input.companyId, {
        name: deriveProjectName(input.decision.effects.task.title),
        description: input.decision.effects.task.description ?? null,
        status: "in_progress",
      });
      return { project: createdProject, createdProject: true };
    }

    if (!projects.resolveByReference) {
      throw unprocessable("Project reference resolution is unavailable in this environment");
    }

    const resolved = await projects.resolveByReference(input.companyId, projectRef);
    if (resolved.ambiguous) {
      throw unprocessable("Project reference is ambiguous");
    }
    if (!resolved.project) {
      throw notFound("Referenced project not found");
    }

    const project = await projects.getById(resolved.project.id);
    if (!project || project.companyId !== input.companyId) {
      throw notFound("Referenced project not found");
    }

    return { project, createdProject: false };
  }

  async function persistLeaderTask(input: {
    companyId: string;
    userId?: string;
    activeProjectId?: string;
    decision: unknown;
  }): Promise<PersistLeaderTaskResult> {
    const decision = parseTaskDecision(input.decision);
    const { project, createdProject } = await resolveProject({
      companyId: input.companyId,
      activeProjectId: input.activeProjectId,
      decision,
    });

    if (decision.effects.task.mode === "update") {
      const taskRef = decision.effects.task.task_ref?.trim();
      if (!taskRef) {
        throw unprocessable("Leader task updates require task_ref");
      }
      const existingTask = await issues.getById(taskRef);
      if (!existingTask || existingTask.companyId !== input.companyId) {
        throw notFound("Task not found");
      }

      const updatedTask = await issues.update(existingTask.id, {
        projectId: project.id,
        title: decision.effects.task.title,
        description: decision.effects.task.description ?? existingTask.description ?? null,
        priority: normalizePriority(decision.effects.task.priority),
      });
      if (!updatedTask) {
        throw notFound("Task not found");
      }

      return {
        project,
        task: updatedTask,
        createdProject,
        createdTask: false,
      };
    }

    const createdTask = await issues.create(input.companyId, {
      projectId: project.id,
      title: decision.effects.task.title,
      description: decision.effects.task.description ?? null,
      status: "todo",
      priority: normalizePriority(decision.effects.task.priority),
      createdByUserId: input.userId ?? null,
    });

    return {
      project,
      task: createdTask,
      createdProject,
      createdTask: true,
    };
  }

  return {
    persistLeaderTask,
  };
}
