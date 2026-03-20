# Paperclip V3.2 Tracker

Status: Active planning and execution tracker for `V3.2`  
Last updated: 2026-03-15

## How To Use This Tracker

This tracker is the execution source of truth for `Paperclip V3.2`.

Rules:

1. Read the `V3.2` design and implementation plan before implementation starts.
2. Every implementation change must map to one tracker task.
3. If no task exists, add one before changing code.
4. Move the active task to `in_progress` before implementation.
5. When finishing a task, update:
   - `Status`
   - `Owner`
   - `Files`
   - `Verification`
   - `Evidence`
   - `Updated`
6. Do not mark a task `done` without recording real evidence.
7. Do not mark a milestone `done` until all child tasks are done.

## Status Legend

- `todo`
- `in_progress`
- `blocked`
- `done`

## References

- Design: `doc/plans/v3.2/2026-03-15-paperclip-v3.2-design.md`
- Plan: `doc/plans/v3.2/2026-03-15-paperclip-v3.2-implementation-plan.md`

## Milestone 0 - V3.2 Framing And Compatibility Guardrails

Status: todo

### T1 - Add approved V3.2 design and implementation docs

Status: done  
Owner: codex  
Files: `doc/plans/v3.2/2026-03-15-paperclip-v3.2-design.md`, `doc/plans/v3.2/2026-03-15-paperclip-v3.2-implementation-plan.md`, `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md`  
Verification: manual review  
Evidence: V3.2 design, milestone-based implementation plan, and tracker added under `doc/plans/v3.2/`  
Updated: 2026-03-15

### T2 - Define `company -> workspace` compatibility map

Status: todo  
Owner:  
Files: `doc/PRODUCT.md`, `doc/GOAL.md`, `doc/SPEC-implementation.md`, `packages/shared/**/*`, `server/**/*`, `ui/**/*`  
Verification: manual review plus targeted grep for user-facing `company` strings  
Evidence:  
Updated:

### T2.1 - Build reuse-first subsystem map for V3.2

Status: todo  
Owner:  
Files: `report/2026-03-14-paperclip-repo-analysis.md`, `doc/plans/v3.2/*.md`, affected milestone notes  
Verification: manual review of explicit adapt/wrap/rename/replace decisions for existing subsystems  
Evidence:  
Updated:

### T3 - Freeze core V3.2 invariants

Status: todo  
Owner:  
Files: `doc/plans/v3.2/*.md`, related top-level docs  
Verification: manual review  
Evidence:  
Updated:

## Milestone 1 - Workspace Bootstrap And Leaderless Mode

Status: todo

### T4 - Add workspace bootstrap flow with skippable leader setup

Status: todo  
Owner:  
Files: `server/src/routes/**/*workspace*`, `server/src/services/**/*workspace*`, `ui/src/pages/**/*Workspace*`, `ui/src/components/**/*Workspace*`  
Verification: targeted server/UI tests for create workspace and skip leader  
Evidence:  
Updated:

### T5 - Model `Leader` as role assignment on a normal agent

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*agent*`, `packages/shared/src/types/**/*agent*`, `server/src/services/**/*agent*`, `ui/src/components/**/*Agent*`  
Verification: targeted tests for leader assignment and reassignment  
Evidence:  
Updated:

### T6 - Support leaderless workspace mode

Status: todo  
Owner:  
Files: `server/src/services/**/*leader*`, `server/src/routes/**/*leader*`, `ui/src/pages/Home.tsx`, `ui/src/pages/Conversations.tsx`  
Verification: targeted tests for leaderless workspace behavior and gated features  
Evidence:  
Updated:

## Milestone 2 - Conversations As A First-Class Surface

Status: todo

### T7 - Add workspace-scoped conversation domain and API

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*conversation*`, `packages/shared/src/types/**/*conversation*`, `server/src/routes/**/*conversation*`, `server/src/services/**/*conversation*`  
Verification: targeted server tests for conversation creation/list/message flows  
Evidence:  
Updated:

### T8 - Build dedicated Conversations UI

Status: todo  
Owner:  
Files: `ui/src/pages/Conversations.tsx`, `ui/src/components/**/*Conversation*`, `ui/src/api/**/*conversation*`  
Verification: targeted UI tests for independent conversation flows  
Evidence:  
Updated:

### T9 - Support direct specialist conversations and `@mention` override

Status: todo  
Owner:  
Files: `server/src/services/**/*routing*`, `server/src/services/**/*conversation*`, `ui/src/components/**/*Composer*`  
Verification: targeted routing tests and composer tests  
Evidence:  
Updated:

### T10 - Add promotion from conversation to durable objects

Status: todo  
Owner:  
Files: `server/src/services/**/*promotion*`, `server/src/services/**/*tasks*`, `server/src/services/**/*artifacts*`, `server/src/services/**/*memory*`, `ui/src/components/**/*Promote*`  
Verification: targeted server tests for promote-to-task/project/artifact/memory  
Evidence:  
Updated:

## Milestone 3 - Home Mission Control And Inbox

Status: todo

### T11 - Build Home aggregate service and UI

Status: todo  
Owner:  
Files: `server/src/services/home.ts`, `server/src/routes/home.ts`, `ui/src/pages/Home.tsx`, `ui/src/components/**/*Home*`  
Verification: targeted home tests  
Evidence:  
Updated:

### T12 - Add Inbox as a first-class surface

Status: todo  
Owner:  
Files: `server/src/services/inbox.ts`, `server/src/routes/inbox.ts`, `ui/src/pages/Inbox.tsx`, `ui/src/components/**/*Inbox*`  
Verification: targeted inbox tests  
Evidence:  
Updated:

### T13 - Implement event-driven proactive routing rules

Status: todo  
Owner:  
Files: `server/src/services/**/*leader*`, `server/src/services/inbox.ts`, `packages/shared/src/types/**/*inbox*`  
Verification: targeted tests for urgent-direct vs inbox-only behavior  
Evidence:  
Updated:

### T13.1 - Support inbox-based clarification loop during async agent work

Status: todo  
Owner:  
Files: `server/src/services/inbox.ts`, `server/src/services/**/*conversation*`, `server/src/services/**/*leader*`, `ui/src/pages/Inbox.tsx`, `ui/src/components/**/*Inbox*`  
Verification: targeted tests for agent clarification requests, user reply, and resumed execution flow  
Evidence:  
Updated:

## Milestone 4 - Dynamic Agent Roster And Proposal Loops

Status: todo

### T14 - Build Agents surface with full config visibility

Status: todo  
Owner:  
Files: `ui/src/pages/Agents.tsx`, `ui/src/components/**/*Agent*`, `ui/src/api/**/*agent*`  
Verification: targeted UI tests for agent detail/config views  
Evidence:  
Updated:

### T15 - Add agent proposal workflow

Status: todo  
Owner:  
Files: `packages/shared/src/types/**/*proposal*`, `server/src/services/proposals.ts`, `server/src/routes/**/*proposal*`, `ui/src/components/**/*Proposal*`  
Verification: targeted tests for capability-gap detection plus propose/approve/reject agent creation  
Evidence:  
Updated:

### T16 - Add configurable agent identity assets and file-authoring contract

Status: todo  
Owner:  
Files: `server/src/services/**/*agent*`, `ui/src/components/**/*Agent*`, `skills/paperclip-create-agent/SKILL.md`, `doc/PRODUCT.md`, adapter-related config paths  
Verification: targeted tests for rules/skills/MCP/routine visibility and persistence, plus manual review of the explicit `AGENTS.md` / `SOUL.md` / `RULES.md` / `TOOLS.md` / `ROUTINES.md` / `HEARTBEAT.md` contract  
Evidence:  
Updated:

## Milestone 5 - Projects, Folder Context, And Execution Threads

Status: todo

### T17 - Add project folder binding and bounded file context

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*project*`, `server/src/services/projects.ts`, `server/src/services/**/*files*`, `ui/src/components/**/*Project*`  
Verification: targeted tests for project folder association and retrieval  
Evidence:  
Updated:

### T18 - Add execution thread model for ongoing work

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*thread*`, `packages/shared/src/types/**/*thread*`, `server/src/services/execution-threads.ts`, `ui/src/components/**/*Thread*`  
Verification: targeted tests for project/conversation/run linkage  
Evidence:  
Updated:

### T18.1 - Add dependent subtasks and agent-to-agent handoff model

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*task*`, `packages/shared/src/types/**/*task*`, `server/src/services/tasks.ts`, `server/src/services/execution-threads.ts`, `ui/src/components/**/*Project*`  
Verification: targeted tests for source-gathering-to-spreadsheet handoff and dependency ordering without assuming a prebuilt specialist roster  
Evidence:  
Updated:

### T19 - Build structured Projects UI around tasks, artifacts, and threads

Status: todo  
Owner:  
Files: `ui/src/pages/Projects.tsx`, `ui/src/components/**/*Project*`, `ui/src/api/**/*project*`  
Verification: targeted UI tests for project detail and project continuation flows  
Evidence:  
Updated:

## Milestone 6 - Artifact Review Loop

Status: todo

### T20 - Define artifact states and review transitions

Status: todo  
Owner:  
Files: `packages/shared/src/types/**/*artifact*`, `server/src/services/artifacts.ts`, `server/src/routes/**/*artifact*`  
Verification: targeted tests for draft/review_needed/approved/blocked  
Evidence:  
Updated:

### T21 - Build artifact viewers and review actions

Status: todo  
Owner:  
Files: `ui/src/components/**/*Artifact*`, `ui/src/pages/**/*Artifact*`  
Verification: targeted UI tests for artifact review actions  
Evidence:  
Updated:

### T22 - Feed artifact review work into Inbox and Home

Status: todo  
Owner:  
Files: `server/src/services/home.ts`, `server/src/services/inbox.ts`, `ui/src/pages/Home.tsx`, `ui/src/pages/Inbox.tsx`  
Verification: targeted tests for review-needed surfacing  
Evidence:  
Updated:

### T22.1 - Add leader review pass before draft artifact delivery

Status: todo  
Owner:  
Files: `server/src/services/artifacts.ts`, `server/src/services/**/*leader*`, `packages/shared/src/types/**/*artifact*`, `ui/src/components/**/*Artifact*`  
Verification: targeted tests for specialist draft -> leader review -> user notification flow  
Evidence:  
Updated:

## Milestone 7 - Memory Fabric And Context Injection

Status: todo

### T23 - Add mixed-scope memory model

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*memory*`, `packages/shared/src/types/**/*memory*`, `server/src/services/memory.ts`  
Verification: targeted memory schema/service tests  
Evidence:  
Updated:

### T24 - Add memory distillation proposal flow

Status: todo  
Owner:  
Files: `server/src/services/memory.ts`, `server/src/services/proposals.ts`, `ui/src/components/**/*Memory*`, `ui/src/components/**/*Proposal*`  
Verification: targeted tests for proposed memory creation from conversation/project output  
Evidence:  
Updated:

### T25 - Build bounded context assembly and retrieval

Status: todo  
Owner:  
Files: `server/src/services/context-assembly.ts`, `server/src/services/**/*leader*`, related tests  
Verification: targeted context assembly tests for workspace/project/agent/global layering  
Evidence:  
Updated:

## Milestone 8 - Usage Policy And Context Inspector

Status: todo

### T26 - Implement runtime routing and usage policy engine

Status: todo  
Owner:  
Files: `server/src/services/runtime-routing.ts`, `server/src/services/usage-policy.ts`, related shared types/tests  
Verification: targeted routing policy tests  
Evidence:  
Updated:

### T27 - Build usage visibility panels

Status: todo  
Owner:  
Files: `ui/src/components/**/*Usage*`, `ui/src/pages/Agents.tsx`, `ui/src/pages/Home.tsx`, `ui/src/pages/Workspace*.tsx`  
Verification: targeted UI tests for per-runtime/per-agent/per-workspace usage display  
Evidence:  
Updated:

### T28 - Add context inspector

Status: todo  
Owner:  
Files: `server/src/services/context-inspector.ts`, `ui/src/components/**/*ContextInspector*`  
Verification: targeted tests for context provenance visibility  
Evidence:  
Updated:

## Milestone 9 - Capability Packs, Search Providers, And Templates

Status: todo

### T29 - Add capability pack system

Status: todo  
Owner:  
Files: `packages/shared/src/types/**/*pack*`, `server/src/services/packs.ts`, `ui/src/components/**/*Pack*`  
Verification: targeted tests for pack definition and assignment  
Evidence:  
Updated:

### T30 - Add web search provider selection

Status: todo  
Owner:  
Files: `packages/shared/src/types/**/*provider*`, `server/src/services/**/*search*`, `ui/src/components/**/*SearchProvider*`  
Verification: targeted tests for provider config persistence and selection  
Evidence:  
Updated:

### T31 - Add workspace templates

Status: todo  
Owner:  
Files: `packages/shared/src/types/**/*template*`, `server/src/services/templates.ts`, `ui/src/components/**/*Template*`  
Verification: targeted tests for template bootstrap flows  
Evidence:  
Updated:

## Milestone 10 - Routines And Auditable Automation

Status: todo

### T32 - Add routine objects and schedule model

Status: todo  
Owner:  
Files: `packages/db/src/schema/**/*routine*`, `packages/shared/src/types/**/*routine*`, `server/src/services/routines.ts`  
Verification: targeted routine schema/service tests  
Evidence:  
Updated:

### T33 - Add auditable scheduled execution

Status: todo  
Owner:  
Files: `server/src/services/scheduler.ts`, `server/src/services/routines.ts`, activity-related services/routes  
Verification: targeted tests for scheduled run logging and policy enforcement  
Evidence:  
Updated:

### T34 - Build routines UI and review flows

Status: todo  
Owner:  
Files: `ui/src/pages/Routines.tsx`, `ui/src/components/**/*Routine*`, `ui/src/pages/Inbox.tsx`  
Verification: targeted UI tests for schedule config and routine results  
Evidence:  
Updated:

## Milestone 11 - Migration, Hardening, And Validation

Status: todo

### T35 - Run compatibility sweep for workspace-first language

Status: todo  
Owner:  
Files: `ui/**/*`, `server/**/*`, `packages/shared/**/*`, `doc/**/*`, `docs/**/*`  
Verification: targeted grep/manual review for user-facing `company` surfaces  
Evidence:  
Updated:

### T36 - Add V3.2 golden-path end-to-end tests

Status: todo  
Owner:  
Files: `tests/e2e/**/*`  
Verification: targeted e2e runs for V3.2 golden paths  
Evidence:  
Updated:

### T37 - Run full repo verification for V3.2 work

Status: todo  
Owner:  
Files: repo-wide  
Verification: `pnpm -r typecheck`, `pnpm test:run`, `pnpm build`  
Evidence:  
Updated:

### T38 - Refresh internal and public docs to match V3.2

Status: todo  
Owner:  
Files: `doc/**/*`, `docs/**/*`, `README.md`, root guidance files  
Verification: manual review  
Evidence:  
Updated:
