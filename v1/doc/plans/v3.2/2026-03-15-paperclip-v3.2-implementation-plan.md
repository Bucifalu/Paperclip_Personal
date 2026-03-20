# Paperclip V3.2 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build `Paperclip V3.2` as a workspace-scoped personal mission control with first-class conversations, structured projects, configurable agents, distilled memory, and usage-aware orchestration.

**Architecture:** Reuse the existing Paperclip control-plane substrate while reframing product semantics from `company` to `workspace`. Introduce `Conversations` and `Projects` as parallel first-class surfaces, keep `Leader` as a configurable workspace role instead of a system primitive, and add the missing mission-control layers: inbox, artifact review, context inspection, usage policy, templates, and capability packs.

**Tech Stack:** Node.js, TypeScript, Express, React, React Query, Drizzle ORM, PostgreSQL/PGlite, existing adapter packages, local CLI runtimes, WebSocket live updates, Vitest, Playwright.

---

## Planning Notes

- This is a large, milestone-driven implementation plan.
- `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md` is the mandatory execution source of truth.
- Internal `company` substrate may remain temporarily, but new product semantics should be `workspace`-first.
- `Leader` is not default and must be modeled as a configurable agent role.
- Usage burn must be treated as product behavior, not a backend-only concern.
- Default execution posture is `adapt existing Paperclip substrate first, rewrite only when clearly necessary`.

## Milestone 0 - V3.2 Framing And Compatibility Guardrails

**Outcome:** Establish `Workspace` as the top-level product language and freeze the core design invariants before deep implementation starts.

**Implementation Areas:**

- `Product/workflow`
  - define `Workspace`, `Conversations`, `Projects`, `Inbox`, `Agents`, `Memory`, `Files`
  - define `Leaderless workspace mode`
  - define `Leader` as a role assignment
- `Shared/db/contracts`
  - inventory all public `company`-named contracts
  - mark which ones remain compatibility-only
- `Server`
  - identify route/service surfaces that can retain `company` internally
- `UI`
  - identify top-level nav, labels, and page framing that must become `workspace`-first
- `Docs/evals`
  - align docs, plan references, tracker references

**Key Tasks:**

1. Add the approved `V3.2` design doc.
2. Add the `V3.2` implementation plan.
3. Add the `V3.2` tracker.
4. Create a compatibility map for `company -> workspace` translation.
5. Add a "do not hardcode Leader" rule to all future implementation notes.
6. Build a reuse-first subsystem map showing which existing code paths should be adapted, wrapped, renamed, or replaced.
7. Mark high-risk hotspots that must not be reimplemented in parallel without an explicit replacement decision.

**Likely Files:**

- `doc/plans/v3.2/*.md`
- `doc/GOAL.md`
- `doc/PRODUCT.md`
- `doc/SPEC-implementation.md`
- `report/2026-03-14-paperclip-repo-analysis.md`
- `packages/shared/src/**/*`
- `server/src/routes/**/*`
- `ui/src/**/*`

**Verification:**

- manual review of docs
- `rg -n "company|workspace|Leader" doc packages/shared server ui`
- manual review of reuse/adapt/replace decisions for the major existing subsystems

## Milestone 1 - Workspace Bootstrap And Leaderless Mode

**Outcome:** A workspace can be created, used immediately, and optionally configured with a `Leader` later.

**Implementation Areas:**

- `Product/workflow`
  - `Create Workspace`
  - suggested `Create your Leader` next step
  - `Skip` path
  - reduced orchestration mode without a leader
- `Shared/db/contracts`
  - workspace bootstrap payloads
  - agent role assignment model
- `Server`
  - workspace creation/update flows
  - leader designation flows
- `UI`
  - workspace bootstrap wizard
  - skip path
  - leader assignment screen
- `Docs/evals`
  - onboarding docs
  - leaderless workspace scenarios

**Key Tasks:**

1. Add a workspace bootstrap flow with optional leader setup.
2. Add an agent role field that can designate one agent as `Leader`.
3. Add a workspace capability state showing whether `Leader` is configured.
4. Prevent orchestration-only features from assuming a leader exists.
5. Add tests for skip/setup later flows.

**Likely Files:**

- `packages/db/src/schema/*workspace*`
- `packages/shared/src/types/*workspace*`
- `packages/shared/src/validators/*workspace*`
- `server/src/routes/*workspace*`
- `server/src/services/*workspace*`
- `ui/src/pages/*Workspace*`
- `ui/src/components/*Workspace*`

**Verification:**

- targeted server tests for workspace bootstrap
- targeted UI tests for leader setup/skip

## Milestone 2 - Conversations As A First-Class Surface

**Outcome:** Independent workspace-scoped conversations behave like a first-class product mode, not a compatibility afterthought.

**Implementation Areas:**

- `Product/workflow`
  - independent conversations
  - conversations with `Leader`
  - conversations with specialists
  - conversation continuation
- `Shared/db/contracts`
  - conversation/message domain types
  - promotion entry points
- `Server`
  - conversation CRUD and message flows
  - workspace scoping enforcement
- `UI`
  - `Conversations` page
  - conversation list
  - message thread
  - default input routing
- `Docs/evals`
  - freeform conversation golden paths

**Key Tasks:**

1. Introduce a dedicated `Conversations` surface and API.
2. Keep conversations workspace-scoped, never global.
3. Support direct specialist conversations alongside `Leader` conversations.
4. Preserve conversation independence from projects by default.
5. Add continuation and recent-thread affordances on `Home`.

**Likely Files:**

- `packages/db/src/schema/*conversation*`
- `packages/shared/src/types/*conversation*`
- `server/src/routes/*conversation*`
- `server/src/services/*conversation*`
- `ui/src/pages/Conversations.tsx`
- `ui/src/components/*Conversation*`

**Verification:**

- targeted server tests for conversation scoping
- targeted UI tests for independent conversation flows

## Milestone 3 - Home Mission Control And Inbox

**Outcome:** `Home` becomes a real operator surface, and `Inbox` becomes the decision queue for human intervention.

**Implementation Areas:**

- `Product/workflow`
  - `Leader quick composer`
  - active agents
  - review-needed items
  - continue working
  - inbox queue
- `Shared/db/contracts`
  - inbox item types
  - review/blocker/follow-up types
- `Server`
  - home aggregate endpoints
  - inbox aggregation service
  - event prioritization
- `UI`
  - `Home`
  - `Inbox`
  - mission-control cards/panels
- `Docs/evals`
  - morning check-in flow

**Key Tasks:**

1. Build a `Home` aggregate endpoint and UI.
2. Add `Inbox` as a real page, not a badge pattern.
3. Route non-urgent proactive items into `Inbox`.
4. Distinguish `urgent direct interruption` vs `inbox item`.
5. Add `Continue Working` cards for recent conversations and projects.
6. Support inbox-based clarification requests during asynchronous multi-agent execution.

**Likely Files:**

- `server/src/services/home.ts`
- `server/src/services/inbox.ts`
- `server/src/routes/home.ts`
- `server/src/routes/inbox.ts`
- `ui/src/pages/Home.tsx`
- `ui/src/pages/Inbox.tsx`
- `ui/src/components/*Inbox*`
- `ui/src/components/*Home*`

**Verification:**

- targeted home/inbox tests
- e2e flow for `Home -> continue conversation/project`

## Milestone 4 - Leader Role, Direct Mentions, And Dynamic Agent Roster

**Outcome:** `Leader` works as a configurable role while agents remain individually configurable and dynamically expandable.

**Implementation Areas:**

- `Product/workflow`
  - `Leader` role assignment
  - `@agent` direct routing
  - dynamic roster
  - agent creation proposals
- `Shared/db/contracts`
  - agent role model
  - proposal model
  - mention routing contracts
- `Server`
  - mention resolution
  - leader assignment service
  - proposal approval flows
- `UI`
  - `Agents` page
  - agent proposal queue/detail
  - role assignment UI
- `Docs/evals`
  - leader vs specialist routing evals

**Key Tasks:**

1. Add explicit `Leader` role assignment for agents.
2. Add direct input routing via `@mention`.
3. Add `Agent proposal` objects and review flow.
4. Keep agent creation approval-gated.
5. Ensure the roster can start empty and grow over time.
6. Define the agent identity pack contract around `AGENTS.md`, `SOUL.md`, `RULES.md`, `TOOLS.md`, `ROUTINES.md`, and `HEARTBEAT.md` where relevant.
7. Ensure leader-driven agent creation/proposal can draft and review those files as part of the workflow.
8. Make delegation capability-first: resolve work against the current roster first, and only open an agent proposal when a real capability gap exists.

**Likely Files:**

- `packages/db/src/schema/*agent*`
- `packages/shared/src/types/*agent*`
- `packages/shared/src/types/*proposal*`
- `server/src/services/agents.ts`
- `server/src/services/proposals.ts`
- `skills/paperclip-create-agent/SKILL.md`
- `doc/PRODUCT.md`
- `ui/src/pages/Agents.tsx`
- `ui/src/components/*Agent*`
- `ui/src/components/*Proposal*`

**Verification:**

- targeted tests for role assignment and mention routing
- targeted tests for proposal approval/rejection

## Milestone 5 - Projects, Tasks, Folder Context, And Execution Threads

**Outcome:** Projects become structured execution spaces with file context, artifacts, and ongoing execution threads.

**Implementation Areas:**

- `Product/workflow`
  - project detail
  - folder association
  - execution threads
  - structured task flows
- `Shared/db/contracts`
  - project folder binding
  - execution thread model
  - task/artifact link model
- `Server`
  - project CRUD and task services
  - execution thread services
  - workspace file binding support
- `UI`
  - `Projects` page
  - project detail
  - thread panel/list
  - folder context panels
- `Docs/evals`
  - project continuation golden path

**Key Tasks:**

1. Add project folder binding as a first-class field.
2. Add execution thread entities or a clear equivalent.
3. Expose task/artifact/thread relationships in project detail.
4. Bound project file access to project context.
5. Add project-scoped "continue execution" entry points.
6. Add dependent subtask modeling or an equivalent execution graph for multi-specialist task decomposition.
7. Support agent-to-agent handoff inside a project task without collapsing everything back into one flat thread.

**Likely Files:**

- `packages/db/src/schema/*project*`
- `packages/db/src/schema/*task*`
- `packages/shared/src/types/*project*`
- `server/src/services/projects.ts`
- `server/src/services/tasks.ts`
- `server/src/services/execution-threads.ts`
- `ui/src/pages/Projects.tsx`
- `ui/src/components/*Project*`

**Verification:**

- project/task server tests
- project detail UI tests
- e2e path for `Conversation -> promote to Project/Task`

## Milestone 6 - Artifact Review Loop

**Outcome:** Outputs become reviewable objects with revision-friendly feedback instead of disappearing into transcript history.

**Implementation Areas:**

- `Product/workflow`
  - artifact creation
  - review-needed states
  - feedback on output
  - revision loop
- `Shared/db/contracts`
  - artifact states
  - artifact review/comment types
- `Server`
  - artifact service
  - review state transitions
  - revision metadata
- `UI`
  - artifact viewers
  - review actions
  - comment anchoring where feasible
- `Docs/evals`
  - artifact review scenarios

**Key Tasks:**

1. Promote important outputs into artifact objects.
2. Add `draft`, `review_needed`, `approved`, `blocked` states.
3. Add feedback/review workflows anchored to artifacts.
4. Surface artifact review items in `Inbox`.
5. Preserve source links back to the conversation/project/run.
6. Add a `Leader` review pass for specialist-produced draft artifacts before final user delivery where the workflow requires synthesis.

**Likely Files:**

- `packages/db/src/schema/*document*`
- `packages/db/src/schema/*asset*`
- `packages/shared/src/types/*artifact*`
- `server/src/services/artifacts.ts`
- `ui/src/components/*Artifact*`
- `ui/src/pages/Artifact*.tsx`

**Verification:**

- artifact service tests
- UI tests for review loop

## Milestone 7 - Memory Fabric And Context Injection

**Outcome:** The product supports mixed global/workspace/project/agent memory with bounded context assembly and visible provenance.

**Implementation Areas:**

- `Product/workflow`
  - memory save/proposal
  - memory browse/fix
  - context provenance
- `Shared/db/contracts`
  - memory scopes
  - distillation payloads
  - context snapshot types
- `Server`
  - memory services
  - distillation flows
  - context assembly services
- `UI`
  - `Memory` page
  - context provenance panels
  - linked memory displays
- `Docs/evals`
  - memory retrieval and injection evals

**Key Tasks:**

1. Add mixed-scope memory modeling.
2. Add memory distillation proposal flows.
3. Add bounded context assembly that respects workspace/project/agent scopes.
4. Keep transcript separate from durable memory.
5. Add visible memory provenance in responses where relevant.

**Likely Files:**

- `packages/db/src/schema/*memory*`
- `packages/shared/src/types/*memory*`
- `server/src/services/memory.ts`
- `server/src/services/context-assembly.ts`
- `ui/src/pages/Memory.tsx`
- `ui/src/components/*Memory*`

**Verification:**

- memory service tests
- context assembly tests
- eval fixtures for correct memory selection

## Milestone 8 - Usage Policy, Runtime Routing, And Context Inspector

**Outcome:** Runtime choice and context selection become visible, reviewable, and burn-aware.

**Implementation Areas:**

- `Product/workflow`
  - runtime rationale
  - usage visibility
  - expensive-work gating
  - context inspector
- `Shared/db/contracts`
  - runtime decision records
  - usage display types
  - context inspector data types
- `Server`
  - runtime policy service
  - usage aggregation
  - context provenance capture
- `UI`
  - usage panel
  - runtime badges
  - context inspector
- `Docs/evals`
  - runtime-routing evals
  - burn threshold scenarios

**Key Tasks:**

1. Add runtime decision capture and rationale.
2. Add per-runtime/per-agent/per-workspace usage rollups.
3. Add approval gating for expensive or risky execution.
4. Build a context inspector explaining what data influenced the response.
5. Make routing policy debuggable rather than implicit.

**Likely Files:**

- `packages/shared/src/types/*usage*`
- `server/src/services/usage-policy.ts`
- `server/src/services/runtime-routing.ts`
- `server/src/services/context-inspector.ts`
- `ui/src/components/*Usage*`
- `ui/src/components/*ContextInspector*`

**Verification:**

- routing policy tests
- usage aggregation tests
- UI tests for runtime/context visibility

## Milestone 9 - Capability Packs, Web Search Providers, And Templates

**Outcome:** Workspaces and agents can be configured faster without losing control or transparency.

**Implementation Areas:**

- `Product/workflow`
  - capability packs
  - web search provider selection
  - workspace templates
- `Shared/db/contracts`
  - pack/template metadata
  - provider preference model
- `Server`
  - pack/template services
  - provider config services
- `UI`
  - pack/template pickers
  - provider config UI
  - bootstrap integration
- `Docs/evals`
  - template/pack onboarding flows

**Key Tasks:**

1. Add capability pack definitions and assignment flows.
2. Add web search provider selection at setup and per-workspace config.
3. Add workspace templates.
4. Use packs/templates to reduce repetitive agent setup.
5. Keep all packs inspectable and editable.

**Likely Files:**

- `packages/shared/src/types/*template*`
- `packages/shared/src/types/*pack*`
- `server/src/services/templates.ts`
- `server/src/services/packs.ts`
- `ui/src/components/*Template*`
- `ui/src/components/*Pack*`

**Verification:**

- template/pack service tests
- bootstrap/template UI tests

## Milestone 10 - Routines, Scheduled Jobs, And Auditable Automation

**Outcome:** The system supports useful background work without devolving into silent, high-burn autonomy.

**Implementation Areas:**

- `Product/workflow`
  - daily brief
  - weekly review
  - inbox cleanup
  - project follow-up
  - scheduled research/reporting
- `Shared/db/contracts`
  - routine definitions
  - schedule models
  - audit log linkage
- `Server`
  - routine scheduler
  - routine execution policy
  - audit logging
- `UI`
  - routines page/panel
  - schedule config UI
  - audit trail views
- `Docs/evals`
  - scheduled-job policy scenarios

**Key Tasks:**

1. Add routines as durable objects.
2. Add auditable scheduled execution.
3. Enforce approval/burn rules on scheduled work.
4. Surface routine results in `Inbox`, `Home`, or project detail.
5. Preserve routine runs in activity/audit trails.

**Likely Files:**

- `packages/db/src/schema/*routine*`
- `packages/shared/src/types/*routine*`
- `server/src/services/routines.ts`
- `server/src/services/scheduler.ts`
- `ui/src/pages/Routines.tsx`
- `ui/src/components/*Routine*`

**Verification:**

- routine/scheduler tests
- UI tests for schedule config

## Milestone 11 - Migration, Hardening, And End-to-End Validation

**Outcome:** `V3.2` is coherent across schema, server, UI, adapters, and docs, and the golden paths are actually verified.

**Implementation Areas:**

- `Product/workflow`
  - migration polish
  - fallback states
  - empty states
- `Shared/db/contracts`
  - compatibility cleanup
  - migration scripts
- `Server`
  - compatibility shims
  - telemetry hardening
  - approval/activity completeness
- `UI`
  - consistency pass
  - error states
  - empty/loading states
- `Docs/evals`
  - golden paths
  - full verification
  - docs refresh

**Key Tasks:**

1. Run compatibility pass on all `company`-named user-facing surfaces.
2. Verify all new contracts across db/shared/server/ui.
3. Add golden-path e2e tests:
   - workspace bootstrap and skip leader
   - conversation to durable work promotion
   - project execution with artifact review
   - inbox-driven review flow
4. Run full verification:
   - `pnpm -r typecheck`
   - `pnpm test:run`
   - `pnpm build`
5. Update public/internal docs to reflect `V3.2`.

**Likely Files:**

- repo-wide
- `tests/e2e/**/*`
- `doc/**/*`
- `docs/**/*`

**Verification:**

- `pnpm -r typecheck`
- `pnpm test:run`
- `pnpm build`
- targeted e2e runs for the new golden paths

## Handoff

This plan is intentionally milestone-based rather than micro-task-only because `V3.2` is a large product reframing, not a single feature branch.

Execution should proceed milestone-by-milestone using:

- `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md`
- one active task at a time
- full contract synchronization across db/shared/server/ui
- regular golden-path validation instead of isolated feature drift
