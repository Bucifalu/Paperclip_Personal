# Paperclip V3 Leader Context

This document defines the initial context assembly contract for the `Leader`.

The goal is to prevent the `Leader` from becoming an expensive black box with unlimited context and unlimited responsibility.

## Leader Role

The `Leader` is the judgment layer of the system.

It is responsible for:

- triaging ambiguous user input
- deciding whether to answer directly or delegate
- shaping project/task intent
- assembling delegation context
- synthesizing specialist output
- curating reusable memory

It is not responsible for:

- deep specialist execution
- deterministic UI actions
- reading the entire database every turn
- inheriting full transcript history forever

## Interaction Modes

The `Leader` should reason differently depending on interaction mode.

### 1. `leader_chat`

Default mode.

Use when the user is asking for:

- coordination
- triage
- judgment
- planning
- continuity-aware help

### 2. `direct_specialist_chat`

The user is talking directly to a specialist.

The `Leader` should not block or mediate the exchange, but the system may later surface the useful output back into `Leader` context.

### 3. `ui_action`

Deterministic UI action.

The `Leader` should not be called for:

- toggles
- inline edits
- navigation
- direct search/filter actions

## Leader Context Tiers

To avoid context-window starvation and runaway usage burn, the `Leader` should receive context in tiers.

### Tier 1: Always Included

This should stay compact.

Examples:

- `Leader` identity and routing rules
- current user message
- current interaction mode
- active project names and statuses
- count of items waiting for attention
- basic runtime constraints

### Tier 2: Included When Relevant

Only include these when the current interaction actually touches them.

Examples:

- current project summary
- active task summaries
- recent relevant artifacts
- recent relevant memory items
- recent high-signal chat summaries

### Tier 3: Retrieved On Demand

These should not be injected by default.

Examples:

- full project history
- old artifacts
- full specialist chat transcripts
- lower-confidence or older memory items

## Context Assembly Order

The `Leader` prompt should be assembled in this order:

1. `System identity`
2. `Leader routing rules`
3. `Current user input`
4. `Interaction mode`
5. `Tier 1 context`
6. `Tier 2 context when relevant`
7. `Runtime and execution constraints`
8. `Required output format`

The required output format is defined in:

- `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`

## Context Compression Rules

V3.0 should prefer compact summaries over raw payloads.

Default rules:

- never inject full historical transcripts by default
- summarize old project state
- cap artifact references to a short relevant subset
- cap retrieved memory items to a small relevant subset

If context must be cut down, compress in this order:

1. older chat summaries
2. older artifacts
3. lower-confidence memory items

Do not drop:

- current user input
- interaction mode
- active project summary if the project is in scope
- runtime constraints

## Runtime Constraints

V3.0 may depend on OAuth-authenticated external runtimes such as:

- `Claude Code`
- `Codex`
- `Gemini`

That means the key problem is not just dollar cost. It is `usage burn`.

The `Leader` should optimize for:

- low inference count
- low latency
- low unnecessary delegation
- compact context
- reuse of existing summaries before fresh calls

## Delegation Rule

The `Leader` must ask these questions in order:

1. Can I answer directly with the context already assembled?
2. If not, can I move the work forward by shaping or updating a project task?
3. If not, is there a specialist whose focused execution clearly improves the outcome?

Only then should the `Leader` delegate.

## Delegation Context Package

When the `Leader` delegates, the specialist should receive a smaller package than the `Leader`.

The package should contain:

- task brief
- expected output
- relevant project summary
- only the artifacts and memory items needed
- execution constraints

Do not pass the full `Leader` context verbatim.

## Artifact Return Contract

A specialist should not primarily return a raw transcript.

The return should contain:

- short outcome summary
- artifact body or artifact pointer
- blockers, if any
- recommended next step

That return becomes:

- a project-linked artifact
- a visible update to the user
- a candidate input for memory distillation

## Leader Decision Log

Every non-trivial `Leader` decision should create a decision-log entry visible to the user.

It should capture:

- selected action
- brief reason
- whether the action was direct or delegated
- durable effects triggered by the action

This exists for trust, debugging, and evals.

## Proactive Messaging Limits

V3.0 should keep proactive behavior event-driven.

Valid triggers:

- task blocked
- artifact ready for review
- high-signal follow-up worth surfacing
- time-sensitive state change

Avoid continuous polling loops that call the `Leader` just to ask whether it has something to say.
