# Paperclip V3 Tracker

Status: Active execution tracker for the V3 migration  
Last updated: 2026-03-14

## How To Use This Tracker

This file is the execution source of truth for implementation progress.

Rules for any agent or human working in this repo:

1. Read this tracker before starting implementation work.
2. Every implementation change must map to a tracker task. If no matching task exists, add one before you start work.
3. Move the active task to `in_progress`.
4. When you finish a task, update:
   - `Status`
   - `Owner`
   - `Files`
   - `Verification`
   - `Evidence`
   - `Updated`
5. Mark a task `done` only after the listed verification has actually run, or explicitly note what could not be run.
6. If blocked, set `Status: blocked` and explain the blocker in `Evidence`.
7. Do not mark a milestone done until all child tasks are done.

## Status Legend

- `todo`
- `in_progress`
- `blocked`
- `done`

## Milestone 1 - V3 Direction And Repo Framing

Status: done

### T1 - Rewrite top-level product docs for V3

Status: done  
Owner: codex  
Files: `AGENTS.md`, `README.md`, `doc/GOAL.md`, `doc/PRODUCT.md`, `doc/SPEC-implementation.md`  
Verification: manual review  
Evidence: top-level repo docs were rewritten from V1 company-control-plane language to V3 mission-control language  
Updated: 2026-03-14

### T2 - Add initial V3 design doc

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-design.md`  
Verification: manual review  
Evidence: initial design doc created and aligned to the validated V3 product direction  
Updated: 2026-03-14

### T3 - Add initial V3 implementation plan

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-implementation.md`  
Verification: manual review  
Evidence: initial phased implementation plan created with concrete schema/server/ui/shared targets  
Updated: 2026-03-14

## Milestone 2 - Prompt And Agent Guidance Hygiene

Status: done

### T4 - Rewrite Paperclip skills for V3 reasoning

Status: done  
Owner: codex  
Files: `skills/paperclip/SKILL.md`, `skills/paperclip-create-agent/SKILL.md`  
Verification: manual review  
Evidence: local Paperclip skills now describe V3 mission-control behavior and treat V1 company routes as compatibility substrate  
Updated: 2026-03-14

### T5 - Rewrite start and runtime docs for V3

Status: done  
Owner: codex  
Files: `docs/start/what-is-paperclip.md`, `docs/start/core-concepts.md`, `docs/start/quickstart.md`, `docs/start/architecture.md`, `docs/guides/agent-developer/how-agents-work.md`, `docs/guides/agent-developer/task-workflow.md`, `docs/agents-runtime.md`  
Verification: manual review  
Evidence: onboarding and runtime docs now point to V3 mission control, Leader/specialists, and the task/brain/files model  
Updated: 2026-03-14

### T6 - Rewrite operational/API docs as V3 migration compatibility docs

Status: done  
Owner: codex  
Files: `doc/CLI.md`, `doc/DEVELOPING.md`, `doc/TASKS.md`, `docs/api/*.md`, `docs/cli/*.md`, `docs/guides/board-operator/*.md`  
Verification: manual review  
Evidence: operational docs now describe current API/CLI as compatibility substrate during V3 migration instead of final product truth  
Updated: 2026-03-14

### T7 - Add execution tracker and enforce tracker discipline

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-tracker.md`, `AGENTS.md`, `CLAUDE.md`  
Verification: manual review  
Evidence: tracker created and root agent instructions updated to require reading/updating it on every implementation task  
Updated: 2026-03-14

## Milestone 3 - Narrow V3.0 To A Real Vertical Slice

Status: done

### T8 - Refactor V3 docs based on external review

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-design.md`, `doc/plans/2026-03-14-paperclip-v3-implementation.md`, `doc/plans/2026-03-14-paperclip-v3-tracker.md`  
Verification: manual review  
Evidence: design and implementation plan were narrowed from a broad horizontal platform build to a V3.0 vertical slice focused on Home, Projects, Chat, artifact return, and distilled memory  
Updated: 2026-03-14

### T9 - Add missing `Leader`, golden-path, and design-system docs

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`, `doc/plans/2026-03-14-paperclip-v3-leader-context.md`, `doc/DESIGN_SYSTEM.md`, `AGENTS.md`, `CLAUDE.md`  
Verification: manual review  
Evidence: added explicit docs for user flows, Leader context assembly, and UI consistency; updated agent instructions to reference them  
Updated: 2026-03-14

## Milestone 4 - Leader-Centric Documentation Contracts

Status: done

### T10 - Align V3 docs around a Leader-centric implementation order

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-design.md`, `doc/plans/2026-03-14-paperclip-v3-leader-context.md`, `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`, `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`, `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`, `doc/plans/2026-03-14-paperclip-v3-implementation.md`, `doc/SPEC-implementation.md`, `AGENTS.md`, `CLAUDE.md`  
Verification: manual review  
Evidence: rewrote the design and implementation contract around `Leader` as judgment layer, added explicit interaction modes, context tiers, concrete context assembly guidance, specialist input/output contract, decision log, strict output schema, and kept `propose` as a lightweight V3 review action  
Updated: 2026-03-14

## Milestone 5 - First Usable Leader-Centric Slice

Status: todo

### T11 - Add shared Leader output schema contract

Status: todo  
Owner:  
Files: `packages/shared/src/types/leader-output.ts`, `packages/shared/src/validators/leader-output.ts`, related indexes and tests  
Verification: `pnpm --filter @paperclipai/shared test -- leader-output.test.ts`  
Evidence:  
Updated:

### T12 - Add minimal Leader service and eval fixture set

Status: todo  
Owner:  
Files: `server/src/services/leader.ts`, `server/src/routes/leader.ts`, `server/src/__tests__/leader.test.ts`, `server/src/__tests__/fixtures/leader-evals.json`  
Verification: `pnpm --filter @paperclipai/server test -- leader.test.ts`  
Evidence:  
Updated:

### T12.5 - Implement and document `assembleLeaderContext()`

Status: todo  
Owner:  
Files: `server/src/services/leader-context.ts`, `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`, related tests  
Verification: targeted server tests for context assembly and budget behavior  
Evidence:  
Updated:

### T13 - Wire one primary Leader runtime path

Status: todo  
Owner:  
Files: preferred runtime adapter integration path, `server/src/services/leader-runtime.ts`, `server/src/__tests__/leader-runtime.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- leader-runtime.test.ts`  
Evidence:  
Updated:

### T14 - Add minimal Leader chat and decision log UI

Status: todo  
Owner:  
Files: `ui/src/pages/Chat.tsx`, `ui/src/components/LeaderThread.tsx`, `ui/src/components/LeaderDecisionLog.tsx`, `ui/src/api/leader.ts`, `ui/src/components/LeaderThread.test.tsx`  
Verification: `pnpm --filter @paperclipai/ui test -- LeaderThread.test.tsx`  
Evidence:  
Updated:

### T15 - Add one specialist delegation path and artifact return

Status: todo  
Owner:  
Files: `server/src/services/delegations.ts`, `server/src/services/documents.ts`, `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`, `server/src/__tests__/delegations.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- delegations.test.ts`  
Evidence:  
Updated:

### T16 - Add minimal project and task persistence

Status: todo  
Owner:  
Files: `server/src/services/v3-projects.ts`, `server/src/routes/v3-projects.ts`, `server/src/__tests__/v3-projects.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- v3-projects.test.ts`  
Evidence:  
Updated:

### T17 - Add direct specialist chat override path

Status: todo  
Owner:  
Files: `server/src/services/agent-chats.ts`, `server/src/routes/agent-chats.ts`, `ui/src/components/SpecialistThread.tsx`, `ui/src/api/agentChats.ts`, `server/src/__tests__/agent-chats.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- agent-chats.test.ts`  
Evidence:  
Updated:

### T18 - Add minimal reusable memory retrieval

Status: todo  
Owner:  
Files: `server/src/services/brain.ts`, `server/src/routes/brain.ts`, `ui/src/components/RelevantMemoryPanel.tsx`, `ui/src/api/brain.ts`, `server/src/__tests__/brain.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- brain.test.ts`  
Evidence:  
Updated:

### T19 - Build Home and Projects shell from real data

Status: todo  
Owner:  
Files: `ui/src/App.tsx`, `ui/src/components/Layout.tsx`, `ui/src/components/Sidebar.tsx`, `ui/src/pages/Home.tsx`, `ui/src/pages/Projects.tsx`, `ui/src/components/TodayPanel.tsx`, `ui/src/components/ActiveProjectList.tsx`, `ui/src/components/RecentArtifactsPanel.tsx`, tests  
Verification: `pnpm --filter @paperclipai/ui test -- Sidebar.test.tsx`  
Evidence:  
Updated:

## Milestone 6 - Real-Use Validation

Status: todo

### T20 - Verify the three golden paths end-to-end

Status: todo  
Owner:  
Files: `tests/e2e/v3-golden-path-1.spec.ts`, `tests/e2e/v3-golden-path-2.spec.ts`, `tests/e2e/v3-golden-path-3.spec.ts`, related support files  
Verification: `pnpm test:e2e -- --grep "v3-golden-path"`  
Evidence:  
Updated:

### T21 - Full repo verification pass

Status: todo  
Owner:  
Files: repo-wide  
Verification: `pnpm -r typecheck`, `pnpm test:run`, `pnpm build`  
Evidence:  
Updated:
