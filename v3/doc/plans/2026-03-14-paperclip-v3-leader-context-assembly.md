# Paperclip V3 Leader Context Assembly

This document turns `Leader context tiers` into an implementation contract.

The goal is to define exactly how `assembleLeaderContext()` should work so the `Leader` does not become a vague prompt with ad-hoc data loading.

## Purpose

`assembleLeaderContext()` is the most important non-UI function in V3.0.

It is responsible for:

- collecting the right data for the current interaction
- keeping context compact
- avoiding unnecessary runtime calls
- producing predictable input for the `Leader`

## Function Shape

Recommended conceptual shape:

```ts
type LeaderInteractionMode = "leader_chat" | "direct_specialist_chat" | "ui_action";

type AssembleLeaderContextInput = {
  userId: string;
  interactionMode: LeaderInteractionMode;
  message: string;
  activeProjectId?: string;
  activeConversationId?: string;
  eventSource?: "user_message" | "artifact_ready" | "task_blocked" | "manual_refresh";
};

type AssembleLeaderContextResult = {
  systemIdentity: string;
  routingRules: string[];
  interaction: {
    mode: LeaderInteractionMode;
    message: string;
    eventSource?: string;
  };
  tier1: object;
  tier2: object;
  tokenBudget: {
    tier1Approx: number;
    tier2Approx: number;
    totalApprox: number;
  };
  retrievalMeta: {
    usedProjectIds: string[];
    usedArtifactIds: string[];
    usedMemoryIds: string[];
    cacheHit: boolean;
  };
  loggingMeta: {
    durationMs: number;
    retrievalSources: string[];
    trimmed: {
      chatSummaries: number;
      memorySummaries: number;
      artifactSummaries: number;
    };
  };
};
```

## Query Order

`assembleLeaderContext()` should load data in this order:

1. `interaction metadata`
   - current message
   - interaction mode
   - event source
2. `active project shell`
   - active project name and status
   - current task summaries if relevant
3. `recent artifacts`
   - recent project-linked artifacts only
4. `relevant memory`
   - compact memory retrieval for current interaction
5. `recent chat summaries`
   - only if needed for continuity
6. `runtime constraints`
   - current runtime
   - review/burn limits

Do not query broad historical data by default.

## Tier Budget Guidance

V3.0 should keep the `Leader` context small and predictable.

Suggested budget targets:

- `Tier 1`: 300-700 tokens
- `Tier 2`: 500-1800 tokens
- total preferred default: under 2500 tokens before system prompt overhead

These are implementation targets, not hard protocol limits.

## Tier 1 Contents

Tier 1 should always include:

- `Leader` identity
- routing rules
- interaction mode
- current message
- active project names and statuses
- count of pending attention items
- runtime/burn constraints

Tier 1 should never include raw long-form transcripts.

## Tier 2 Contents

Tier 2 should include only relevant compact summaries:

- current project summary
- active task summaries
- recent artifact summaries
- relevant memory summaries
- recent high-signal chat summaries

Tier 2 should prefer precomputed summaries over raw records.

## Retrieval Strategy

V3.0 retrieval should stay simple.

Recommended order:

1. explicit project linkage
2. recency
3. lightweight keyword match over titles/summaries
4. optional later ranking improvements

Do not block V3.0 on sophisticated embedding retrieval.

## Cache Strategy

To reduce usage burn and latency:

- cache Tier 1 for the current session briefly
- cache project summaries
- cache recent artifact summaries
- cache recent memory retrieval for the active project

Invalidate when:

- active project changes
- artifact set changes
- user explicitly refreshes
- relevant task status changes

## Compression Order

If the context is too large, trim in this order:

1. older chat summaries
2. lower-confidence memory hits
3. older artifact summaries

Never drop:

- current interaction
- active project shell
- runtime constraints

## Output Formatting Rules

The assembled context should be normalized before it reaches the `Leader`.

Rules:

- summaries over raw blobs
- explicit labels over inferred meaning
- structured arrays over long concatenated prose
- stable field names for deterministic downstream prompt construction

## Logging

For debugging and evals, record:

- how long context assembly took
- which retrieval sources were used
- approximate token size
- whether cached summaries were reused

In the initial implementation, these values should be returned as `loggingMeta`
from `assembleLeaderContext()` so tests and server-side debugging can assert them
without adding a separate telemetry system first.

This should not be shown as raw telemetry to the user by default, but it should exist for debugging and iteration.
