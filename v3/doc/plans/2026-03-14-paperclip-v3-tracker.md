# Paperclip V3 Tracker

Status: Active execution tracker for the V3 migration  
Last updated: 2026-03-15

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

Status: done

### T11 - Add shared Leader output schema contract

Status: done  
Owner: codex  
Files: `packages/shared/src/types/leader-output.ts`, `packages/shared/src/validators/leader-output.ts`, `packages/shared/src/types/index.ts`, `packages/shared/src/validators/index.ts`, `packages/shared/src/index.ts`, `packages/shared/src/__tests__/leader-output.test.ts`, `packages/shared/package.json`  
Verification: `pnpm --filter @paperclipai/shared typecheck`; `pnpm --filter @paperclipai/shared test -- leader-output.test.ts`  
Evidence: added a strict discriminated `LeaderOutput` union, action-matched Zod validator, safe fallback helpers, barrel exports, and shared contract tests for valid delegate output, mismatched effects, fallback behavior, and direct-answer parsing; minimal harness adjustment in `packages/shared/package.json` was required because the tracker verification command assumed a local shared test script/config but `@paperclipai/shared` had none  
Updated: 2026-03-14

### T12 - Add minimal Leader service and eval fixture set

Status: done  
Owner: codex  
Files: `server/src/services/leader.ts`, `server/src/routes/leader.ts`, `server/src/routes/index.ts`, `server/src/app.ts`, `server/src/__tests__/leader.test.ts`, `server/src/__tests__/fixtures/leader-evals.json`, `server/package.json`  
Verification: `pnpm --filter @paperclipai/server test -- leader.test.ts`; `pnpm --filter @paperclipai/server typecheck`  
Evidence: added a minimal `/api/leader` endpoint and local Leader service that classifies representative V3 inputs into validated shared `LeaderOutput` decisions, plus a fixture-backed eval test covering direct answer, delegate, task, note, and memory cases; minimal harness adjustment in `server/package.json` was required because the tracker verification command assumed a local server test script but `@paperclipai/server` did not define one  
Updated: 2026-03-14

### T12.5 - Implement and document `assembleLeaderContext()`

Status: done  
Owner: codex  
Files: `server/src/services/leader-context.ts`, `server/src/__tests__/leader-context.test.ts`, `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`  
Verification: `pnpm --filter @paperclipai/server test -- leader-context.test.ts`; `pnpm --filter @paperclipai/server typecheck`  
Evidence: added a pure `assembleLeaderContext()` service with the documented input shape, tiered output, token-budget estimation, deterministic Tier 2 compression order, retrieval metadata, and server-side logging metadata; updated the context-assembly doc minimally to make `loggingMeta` explicit because the logging section required these fields but the example result shape previously omitted them  
Updated: 2026-03-14

### T13 - Wire one primary Leader runtime path

Status: done  
Owner: codex  
Files: `server/src/services/leader-runtime.ts`, `server/src/services/leader.ts`, `server/src/services/leader-context.ts`, `server/src/routes/leader.ts`, `server/src/__tests__/leader-runtime.test.ts`, `server/src/__tests__/leader.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- leader-runtime.test.ts`; `pnpm --filter @paperclipai/server test -- leader.test.ts`; `pnpm --filter @paperclipai/server typecheck`  
Evidence: added a single primary Leader runtime service with `codex` as the default runtime identity, validated runtime output through the shared Leader schema before returning it, surfaced latency and token-approx instrumentation, and used safe fallback on invalid runtime output; wired `leaderService()` through context assembly plus the runtime path without expanding into broader adapter-registry or multi-runtime routing work  
Updated: 2026-03-14

### T14 - Add minimal Leader chat and decision log UI

Status: done  
Owner: codex  
Files: `ui/src/pages/Chat.tsx`, `ui/src/components/LeaderThread.tsx`, `ui/src/components/LeaderDecisionLog.tsx`, `ui/src/api/leader.ts`, `ui/src/components/LeaderThread.test.tsx`, `ui/src/api/index.ts`, `ui/src/App.tsx`, `ui/vitest.config.ts`, `ui/package.json`  
Verification: `pnpm --filter @paperclipai/ui test -- LeaderThread.test.tsx`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: added a minimal `Chat` page with `LeaderThread` and `LeaderDecisionLog`, wired a small `leaderApi` client into the UI route tree, and covered the core send-message/render-decision flow with a focused jsdom test; minimal harness adjustment was required in `ui/vitest.config.ts` and `ui/package.json` because the task verification command could not resolve the repo's `@/` alias under Vitest without local UI test config  
Updated: 2026-03-14

### T15 - Add one specialist delegation path and artifact return

Status: done  
Owner: codex  
Files: `server/src/services/delegations.ts`, `server/src/services/leader.ts`, `server/src/services/documents.ts`, `server/src/__tests__/delegations.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- delegations.test.ts`; `pnpm --filter @paperclipai/server test -- leader.test.ts`; `pnpm --filter @paperclipai/server typecheck`  
Evidence: added a minimal internal delegation service for the `research` specialist with a compact `SpecialistInput` contract, local validation/fallback for `SpecialistOutput`, artifact draft formatting via `documents.ts`, and Leader-side synthesis that preserves the `delegate` action while returning artifact content in `user_response`; no shared schema or persistence expansion was required because the existing `delegate` contract could already carry the delegation effect while the artifact preview was surfaced through the synthesized response text  
Updated: 2026-03-14

### T16 - Add minimal project and task persistence

Status: done  
Owner: codex  
Files: `server/src/services/v3-projects.ts`, `server/src/routes/v3-projects.ts`, `server/src/__tests__/v3-projects.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- v3-projects.test.ts`; `pnpm --filter @paperclipai/server typecheck`  
Evidence: added a minimal V3 persistence facade that validates `create_or_update_task` Leader outputs, reuses the existing `projectService` and `issueService` compatibility substrate, creates a project on-demand when `project_ref=active` has no active project, updates existing tasks when `task_ref` is present, and exposes the flow through a small board-only route; global app wiring was intentionally left out because the tracker scope for T16 only covered the new service, route, and test files  
Updated: 2026-03-14

### T17 - Add direct specialist chat override path

Status: done  
Owner: codex  
Files: `server/src/services/agent-chats.ts`, `server/src/routes/agent-chats.ts`, `ui/src/components/SpecialistThread.tsx`, `ui/src/api/agentChats.ts`, `server/src/__tests__/agent-chats.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- agent-chats.test.ts`; `pnpm --filter @paperclipai/server typecheck`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: added a minimal in-memory direct specialist chat service with `research` as the supported path, board-only routes for create/send/promote, promotion of useful specialist output into project work through the V3 task persistence facade from T16, plus a small UI API/client pair and `SpecialistThread` component; global app wiring was intentionally left out because the tracker scope for T17 only covered the new service, route, UI adapter files, and server test  
Updated: 2026-03-14

### T18 - Add minimal reusable memory retrieval

Status: done  
Owner: codex  
Files: `server/src/services/brain.ts`, `server/src/routes/brain.ts`, `ui/src/components/RelevantMemoryPanel.tsx`, `ui/src/api/brain.ts`, `server/src/__tests__/brain.test.ts`  
Verification: `pnpm --filter @paperclipai/server test -- brain.test.ts`; `pnpm --filter @paperclipai/server typecheck`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: added a minimal in-memory brain service that persists only validated `save_memory` Leader outputs and retrieves relevant memory via simple term-overlap scoring with project boost, board-only routes for save/retrieve, plus a small UI API and `RelevantMemoryPanel` component; as with T16/T17, global app wiring was intentionally left out because the tracker scope for T18 only covered the new service, route, UI adapter files, and server test  
Updated: 2026-03-14

### T19 - Build Home and Projects shell from real data

Status: done  
Owner: codex  
Files: `ui/src/App.tsx`, `ui/src/components/Layout.tsx`, `ui/src/components/Sidebar.tsx`, `ui/src/components/Sidebar.test.tsx`, `ui/src/pages/Home.tsx`, `ui/src/pages/Projects.tsx`, `ui/src/components/TodayPanel.tsx`, `ui/src/components/ActiveProjectList.tsx`, `ui/src/components/RecentArtifactsPanel.tsx`  
Verification: `pnpm --filter @paperclipai/ui test -- Sidebar.test.tsx`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: replaced the legacy primary shell nav with `Home`, `Projects`, and `Chat`; added a new `Home` page composed of `Today`, `Active Projects`, and `Recent Artifacts` panels powered by existing dashboard/projects/issues/activity queries; redirected the default company landing path to `/home`; reshaped `Projects` into a calmer V3 project shell with live project cards and direct project-detail entry; kept changes scoped to the task file list without adding new API surface  
Updated: 2026-03-14

## Milestone 6 - Real-Use Validation

Status: done

### T20 - Verify the three golden paths end-to-end

Status: done  
Owner: codex  
Files: `tests/e2e/playwright.config.ts`, `tests/e2e/support/v3-helpers.ts`, `tests/e2e/v3-golden-path-1.spec.ts`, `tests/e2e/v3-golden-path-2.spec.ts`, `tests/e2e/v3-golden-path-3.spec.ts`, `server/src/app.ts`, `server/src/routes/index.ts`, `server/src/services/agent-chats.ts`, `ui/src/pages/Chat.tsx`, `ui/src/components/SpecialistThread.tsx`, `ui/src/pages/Home.tsx`  
Verification: `pnpm test:e2e -- --grep "v3-golden-path"`  
Evidence: fixed the Playwright harness to use the repo's non-interactive `pnpm dev:once` startup path, added three end-to-end specs that exercise the documented V3 golden paths, mounted the previously local-only `agent-chats` and `brain` routes needed by those flows, exposed specialist promotion in `Chat`, surfaced relevant memory on `Home`, and verified all three golden paths pass end-to-end; minimal limitation noted during verification: GP1 currently validates the implemented delegation-to-artifact path, while durable task promotion is covered in GP3 because the current `LeaderOutput` contract cannot express both delegation/artifact return and task persistence in a single decision without a schema change  
Updated: 2026-03-14

### T21 - Full repo verification pass

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-tracker.md`, `packages/db/package.json`, `cli/package.json`  
Verification: `pnpm -r typecheck`, `pnpm test:run`, `pnpm build`  
Evidence: all three repo-wide verification commands now pass on Windows as of 2026-03-15: `pnpm -r typecheck`, `pnpm test:run`, and `pnpm build`; the earlier `T21` block was resolved by the Windows portability fixes in `packages/db/package.json` and `cli/package.json` plus the cross-platform adapter/worktree stabilization completed in `T22`  
Updated: 2026-03-15

### T22 - Stabilize repo verification on Windows for adapter/worktree tests

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-tracker.md`, `packages/adapter-utils/src/server-utils.ts`, `packages/adapters/codex-local/src/server/codex-home.ts`, `packages/adapters/codex-local/src/server/execute.ts`, `packages/adapters/cursor-local/src/server/execute.ts`, `server/src/services/workspace-runtime.ts`, `server/src/__tests__/codex-local-execute.test.ts`, `server/src/__tests__/codex-local-skill-injection.test.ts`, `server/src/__tests__/cursor-local-skill-injection.test.ts`, `server/src/__tests__/paperclip-skill-utils.test.ts`, `server/src/__tests__/workspace-runtime.test.ts`, `server/src/__tests__/opencode-local-adapter-environment.test.ts`, `cli/src/__tests__/worktree.test.ts`  
Verification: `pnpm test:run`  
Evidence: root-cause investigation showed the remaining Windows failures clustered into three cross-platform issues: PATH/shebang resolution for extensionless local test commands, directory/file linking behavior without symlink privilege, and Unix-only shells/assertions in adapter/worktree tests; fixed the common spawn/link utilities in `packages/adapter-utils`, added a safe file fallback for worktree Codex auth seeding, updated `workspace-runtime` to use platform-appropriate shells, and rewrote the affected tests to validate behavior with cross-platform fixtures instead of Unix-only assumptions; `pnpm test:run` now passes repo-wide on Windows  
Updated: 2026-03-15

## Milestone 7 - V3 Recovery

Status: in_progress

### T23 - Restore usable board shell and workspace-first bootstrap copy

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-tracker.md`, `ui/src/App.tsx`, `ui/src/components/Sidebar.tsx`, `ui/src/components/Sidebar.test.tsx`, `ui/src/components/CompanyRail.tsx`, `ui/src/lib/company-routes.ts`, `ui/src/lib/company-routes.test.ts`  
Verification: `pnpm --filter @paperclipai/ui test -- Sidebar.test.tsx`; `pnpm --filter @paperclipai/ui test -- company-routes.test.ts`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: root-cause investigation showed the broken `/home` experience was not primarily a page bug but a route classification bug: `ui/src/lib/company-routes.ts` did not recognize `home`, `chat`, `settings`, or `tests` as board routes, so unprefixed V3 paths were interpreted as company prefixes like `HOME`; fixed that route contract, restored the sidebar from the minimal `Mission Control` shell to a usable prefixed workspace nav with `Agents`, `Inbox`, `Issues`, `Goals`, `Activity`, and visible workspace settings access, changed workspace bootstrap/onboarding copy to stop presenting the product as company-first, and aligned company-rail home navigation with the V3 shell  
Updated: 2026-03-15

### T24 - Stabilize local agent provider discovery for create/run flows

Status: done  
Owner: codex  
Files: `doc/plans/2026-03-14-paperclip-v3-tracker.md`, `ui/src/lib/agent-adapters.ts`, `ui/src/lib/agent-adapters.test.ts`, `ui/src/components/agent-config-defaults.ts`, `ui/src/components/OnboardingWizard.tsx`, `ui/src/pages/NewAgent.tsx`  
Verification: `pnpm --filter @paperclipai/ui test -- agent-adapters.test.ts`; `pnpm --filter @paperclipai/ui typecheck`  
Evidence: root-cause investigation on the current Windows environment showed `codex` and `gemini` commands available in PATH but `claude` absent, while the onboarding/default create flow still started on `claude_local`; in addition, the onboarding wizard ran adapter environment tests but still created the agent even when the result status was `fail`, which led directly to broken `adapter_failed` runs; fixed the contract by introducing a shared UI helper for local adapter defaults/env gating, switching the default create adapter to `codex_local` in line with the V3 reference runtime, and blocking both onboarding and `New Agent` creation when a local adapter environment test fails  
Updated: 2026-03-15
