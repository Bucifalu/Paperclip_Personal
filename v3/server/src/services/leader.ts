import {
  type LeaderAction,
  type LeaderOutput,
} from "@paperclipai/shared";
import {
  LEADER_INTERACTION_MODES,
  LEADER_EVENT_SOURCES,
  assembleLeaderContext,
  type LeaderEventSource,
  type LeaderInteractionMode,
} from "./leader-context.js";
import { createDelegationService } from "./delegations.js";
import { createLeaderRuntimeService } from "./leader-runtime.js";

export interface LeaderRequest {
  message: string;
  userId?: string;
  interactionMode?: LeaderInteractionMode;
  activeProjectId?: string;
  activeConversationId?: string;
  eventSource?: LeaderEventSource;
}

export interface LeaderEvalFixtureExpected {
  action: LeaderAction;
  requires_review?: boolean;
  delegation_agent?: string;
}

export interface LeaderEvalFixture {
  name: string;
  input: LeaderRequest;
  expected: LeaderEvalFixtureExpected;
}
export { LEADER_INTERACTION_MODES, LEADER_EVENT_SOURCES };

export function leaderService(options?: {
  runtimeService?: ReturnType<typeof createLeaderRuntimeService>;
  delegationService?: ReturnType<typeof createDelegationService>;
}) {
  const runtimeService = options?.runtimeService ?? createLeaderRuntimeService();
  const delegationService = options?.delegationService ?? createDelegationService();

  return {
    async decide(input: LeaderRequest): Promise<LeaderOutput> {
      const context = assembleLeaderContext({
        userId: input.userId ?? "board-user",
        interactionMode: input.interactionMode ?? "leader_chat",
        message: input.message,
        activeProjectId: input.activeProjectId,
        activeConversationId: input.activeConversationId,
        eventSource: input.eventSource,
      });
      const runtimeResult = await runtimeService.run({
        message: input.message,
        context,
      });
      if (runtimeResult.decision.action !== "delegate") {
        return runtimeResult.decision;
      }

      const delegationResult = await delegationService.execute({
        decision: runtimeResult.decision,
        context,
        runtime: runtimeResult.runtime,
      });

      return {
        ...runtimeResult.decision,
        user_response: delegationResult.leaderResponse,
        reasoning: delegationResult.leaderReasoning,
      };
    },
  };
}
