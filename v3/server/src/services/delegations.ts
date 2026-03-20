import { z } from "zod";
import type { LeaderDelegateOutput } from "@paperclipai/shared";
import {
  createArtifactDocumentDraft,
  type ArtifactDocumentDraft,
} from "./documents.js";
import type { AssembleLeaderContextResult } from "./leader-context.js";

export interface SpecialistInput {
  specialist: string;
  goal: string;
  expectedArtifactType: string;
  projectSummary?: string;
  taskSummary?: string;
  artifactSummaries?: string[];
  memorySummaries?: string[];
  constraints: {
    runtime: string;
    internetAllowed: boolean;
    reviewRequiredForSensitiveActions: boolean;
    usagePreference: "low" | "balanced" | "high-value";
  };
}

export interface SpecialistOutput {
  status: "completed" | "blocked" | "failed";
  summary: string;
  artifact?: {
    type: string;
    title: string;
    body: string;
  };
  blocker?: string;
  recommendedNextStep?: string;
}

export interface DelegationExecutionResult {
  specialistInput: SpecialistInput;
  specialistOutput: SpecialistOutput;
  artifactDraft?: ArtifactDocumentDraft;
  leaderResponse: string;
  leaderReasoning: string;
}

export interface CreateDelegationServiceOptions {
  executeSpecialist?: (input: SpecialistInput) => Promise<SpecialistOutput> | SpecialistOutput;
}

const specialistArtifactSchema = z
  .object({
    type: z.string().trim().min(1),
    title: z.string().trim().min(1),
    body: z.string().trim().min(1),
  })
  .strict();

const specialistCompletedSchema = z
  .object({
    status: z.literal("completed"),
    summary: z.string().trim().min(1),
    artifact: specialistArtifactSchema.optional(),
    blocker: z.string().trim().min(1).optional(),
    recommendedNextStep: z.string().trim().min(1).optional(),
  })
  .strict();

const specialistBlockedSchema = z
  .object({
    status: z.literal("blocked"),
    summary: z.string().trim().min(1),
    artifact: specialistArtifactSchema.optional(),
    blocker: z.string().trim().min(1),
    recommendedNextStep: z.string().trim().min(1).optional(),
  })
  .strict();

const specialistFailedSchema = z
  .object({
    status: z.literal("failed"),
    summary: z.string().trim().min(1),
    artifact: specialistArtifactSchema.optional(),
    blocker: z.string().trim().min(1).optional(),
    recommendedNextStep: z.string().trim().min(1).optional(),
  })
  .strict();

const specialistOutputSchema = z.discriminatedUnion("status", [
  specialistCompletedSchema,
  specialistBlockedSchema,
  specialistFailedSchema,
]);

function toSentenceCase(value: string): string {
  if (value.length === 0) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function compactSummary(values: string[]): string | undefined {
  const joined = values.filter((value) => value.trim().length > 0).join(" ");
  const compact = joined.replace(/\s+/g, " ").trim();
  return compact.length > 0 ? compact : undefined;
}

function buildSpecialistInput(
  decision: LeaderDelegateOutput,
  context: AssembleLeaderContextResult,
  runtime: string,
): SpecialistInput {
  return {
    specialist: decision.effects.delegation.agent,
    goal: decision.effects.delegation.goal,
    expectedArtifactType: decision.effects.delegation.expected_artifact_type,
    projectSummary: context.tier2.currentProject?.summary,
    taskSummary: compactSummary(context.tier2.activeTasks.map((task) => task.summary)),
    artifactSummaries: context.tier2.artifactSummaries.map((artifact) => artifact.summary),
    memorySummaries: context.tier2.memorySummaries.map((memory) => memory.summary),
    constraints: {
      runtime,
      internetAllowed: context.tier1.runtimeConstraints.internetAllowed,
      reviewRequiredForSensitiveActions:
        context.tier1.runtimeConstraints.reviewRequiredForSensitiveActions,
      usagePreference: context.tier1.runtimeConstraints.usagePreference,
    },
  };
}

function createDefaultResearchOutput(input: SpecialistInput): SpecialistOutput {
  if (input.specialist !== "research") {
    return {
      status: "blocked",
      summary: `No local specialist path is configured for ${input.specialist}.`,
      blocker: `Unsupported specialist: ${input.specialist}.`,
      recommendedNextStep: "Keep this in Leader chat until a supported specialist path exists.",
    };
  }

  const goalTitle = toSentenceCase(input.goal.replace(/[.?!]+$/, "").trim() || "Research brief");
  const body = [
    `# ${goalTitle}`,
    "",
    "## Focus",
    input.goal,
    "",
    "## Execution Constraints",
    `- Runtime: ${input.constraints.runtime}`,
    `- Internet allowed: ${input.constraints.internetAllowed ? "yes" : "no"}`,
    `- Usage preference: ${input.constraints.usagePreference}`,
    "",
    "## Recommended Output",
    "Return a concise comparison, highlight the strongest differentiation signal, and end with the next best step.",
  ].join("\n");

  return {
    status: "completed",
    summary: `Completed a focused research pass for ${input.goal}.`,
    artifact: {
      type: input.expectedArtifactType,
      title: `${goalTitle} artifact`,
      body,
    },
    recommendedNextStep: "Review the artifact and promote the strongest insight into durable project work.",
  };
}

function normalizeSpecialistOutput(rawOutput: unknown): SpecialistOutput {
  const parsed = specialistOutputSchema.safeParse(rawOutput);
  if (parsed.success) {
    return parsed.data;
  }

  return {
    status: "failed",
    summary: "The specialist returned an invalid result, so the delegation was kept safe.",
    blocker: parsed.error.issues[0]?.message,
    recommendedNextStep: "Retry the delegation with a tighter brief.",
  };
}

function buildLeaderResponse(
  specialistOutput: SpecialistOutput,
  artifactDraft?: ArtifactDocumentDraft,
): { leaderResponse: string; leaderReasoning: string } {
  const parts = [specialistOutput.summary];

  if (artifactDraft) {
    parts.unshift(
      `I delegated this and returned a ${artifactDraft.type} artifact: ${artifactDraft.title}.`,
    );
    parts.push(`Artifact preview: ${artifactDraft.preview}`);
  } else if (specialistOutput.status === "completed") {
    parts.unshift("I delegated this and brought back the specialist result.");
  } else {
    parts.unshift("I delegated this, but the specialist result needs follow-up before it is useful.");
  }

  if (specialistOutput.blocker) {
    parts.push(`Blocker: ${specialistOutput.blocker}`);
  }

  if (specialistOutput.recommendedNextStep) {
    parts.push(`Next step: ${specialistOutput.recommendedNextStep}`);
  }

  return {
    leaderResponse: parts.join("\n\n"),
    leaderReasoning: artifactDraft
      ? "Focused specialist execution produced an artifact worth surfacing immediately."
      : specialistOutput.status === "completed"
        ? "Focused specialist execution added value beyond a shallow direct answer."
        : "The delegation ran, but the returned result still needs explicit follow-up.",
  };
}

export function createDelegationService(options: CreateDelegationServiceOptions = {}) {
  const executeSpecialist = options.executeSpecialist ?? createDefaultResearchOutput;

  return {
    async execute(input: {
      decision: LeaderDelegateOutput;
      context: AssembleLeaderContextResult;
      runtime: string;
    }): Promise<DelegationExecutionResult> {
      const specialistInput = buildSpecialistInput(input.decision, input.context, input.runtime);
      const rawOutput = await executeSpecialist(specialistInput);
      const specialistOutput = normalizeSpecialistOutput(rawOutput);
      const artifactDraft = specialistOutput.artifact
        ? createArtifactDocumentDraft(specialistOutput.artifact)
        : undefined;
      const { leaderResponse, leaderReasoning } = buildLeaderResponse(
        specialistOutput,
        artifactDraft,
      );

      return {
        specialistInput,
        specialistOutput,
        artifactDraft,
        leaderResponse,
        leaderReasoning,
      };
    },
  };
}
