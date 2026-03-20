# Paperclip V3 Implementation Spec

Status: Active implementation contract for the V3 migration  
Date: 2026-03-14  
Audience: Product, engineering, and agent-integration authors  
Source inputs: `doc/plans/2026-03-14-paperclip-v3-design.md`, `doc/plans/2026-03-14-paperclip-v3-leader-context.md`, `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`, `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`, `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`, `doc/plans/2026-03-14-paperclip-v3-implementation.md`

## 1. Document Role

This document is the concrete implementation contract for the current V3.0 direction.

The old V1 company-control-plane model may remain in the codebase as migration substrate, but it is no longer the desired product identity.

When there is a conflict, these documents control direction in this order:

1. `doc/plans/2026-03-14-paperclip-v3-design.md`
2. `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
3. `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
4. `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`
5. `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`
6. `doc/plans/2026-03-14-paperclip-v3-implementation.md`
7. this file

## 2. V3.0 Outcome

Paperclip V3.0 must provide one usable `Leader`-centric loop:

1. the user captures an ambiguous request
2. the `Leader` decides what the request means
3. the system either answers directly or delegates to one specialist path
4. the result returns as a useful artifact or durable work update
5. useful context can be reused later

Success means the builder can use this loop daily.

## 3. Explicit Product Decisions

| Topic | V3.0 Decision |
|---|---|
| Product identity | Personal mission control, not company control plane |
| User mode | Single-user first |
| Runtime approach | One primary runtime path first |
| Primary entry point | `Leader` chat |
| Specialist access | Direct specialist chat remains available as override |
| Deterministic actions | Must bypass the `Leader` |
| Memory | Minimal reusable memory layer, not a full Brain app |
| Home shell | Built after real data exists |
| Usage concern | Optimize for low usage burn across OAuth-authenticated runtimes |
| Existing `company` model | Compatibility substrate only |

## 4. In Scope For V3.0

- `Leader`-centric chat loop
- `Leader` structured output and validation
- visible `Leader Decision Log`
- one real specialist delegation path
- minimal project/task persistence
- minimal artifact return flow
- direct specialist chat as override
- minimal reusable memory save/retrieval
- Home, Projects, Chat shell built from live data

## 5. Out Of Scope For V3.0

- broad multi-runtime routing
- standalone Brain surface
- standalone Files surface
- standalone Routines surface
- deep capability management UI
- broad mixed-initiative behavior
- aggressive background polling
- enterprise or multi-user features

## 6. Required Interaction Modes

The product must support exactly these three interaction modes in V3.0:

### `leader_chat`

Used for ambiguous requests, triage, planning, coordination, and continuity-aware work.

### `direct_specialist_chat`

Used when the user explicitly wants a specialist without real-time `Leader` mediation.

### `ui_action`

Used for deterministic non-LLM actions such as toggles, edits, and navigation.

The `Leader` must not be called for `ui_action`.

## 7. Required Behavioral Invariants

### 7.1 Leader Routing

The `Leader` must follow this order:

1. answer directly if possible
2. create or update durable work if needed
3. delegate only when specialist execution clearly improves the outcome

### 7.2 Leader Scope

The `Leader` owns:

- judgment
- continuity
- context assembly
- output synthesis
- memory curation

The `Leader` does not own:

- deep execution
- deterministic UI actions
- routine scheduling

### 7.3 Durable Truth

Persistent truth should live in durable objects such as:

- projects
- tasks
- artifacts
- reusable memory
- conversations/messages where needed

Chat is a surface, not the only ledger.

### 7.4 Usage-Burn Control

The system must optimize for:

- low inference count
- low latency
- low unnecessary delegation
- compact context
- reuse of previous summaries/artifacts before new inference

### 7.5 Proactivity

V3.0 proactivity must be event-driven only.

Valid triggers:

- blocked work
- artifact ready
- important follow-up
- time-sensitive state change

## 8. Leader Contracts

The `Leader` is only considered implemented when all three contracts exist:

1. context assembly contract
2. output schema contract
3. eval fixture set

At least one specialist path is only considered implemented when the specialist input/output contract exists too.

The output schema must be validated before effects are applied.

If validation fails:

- do not apply side effects
- surface a safe fallback
- record the invalid output for debugging

The `propose` action may remain in V3.0, but it must stay lightweight:

- review surfaced inline in chat, decision log, or a minimal review surface
- approve or dismiss only
- no heavyweight standalone proposal subsystem

## 9. UI Requirements

The primary V3 shell must expose:

- `Home`
- `Projects`
- `Chat`

The chat surface must show:

- `Leader` response
- visible `Leader Decision Log`
- direct specialist override path

The UI must avoid forcing the user through the `Leader` for deterministic actions.

## 10. Implementation Priority

The correct implementation order is:

1. `Leader` contracts
2. shared schema and validation
3. minimal `Leader` endpoint
4. primary runtime path
5. minimal chat UI
6. one delegation path
7. minimal durable work
8. minimal memory retrieval
9. Home and Projects shell
10. golden-path verification

If this order is violated, the repo risks rebuilding platform breadth before proving product usefulness.
