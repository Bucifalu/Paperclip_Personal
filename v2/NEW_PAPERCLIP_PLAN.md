# New Paperclip Workspace Refactor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform Paperclip from a company control plane into a single-user workspace OS for life and project management, while preserving its best orchestration primitives: agent hierarchy, task execution, cost control, activity logging, and runtime continuity.

**Architecture:** Keep the existing execution engine, adapter system, task runtime state, and budget controls. Replace the product model and language from `company/org/CEO/approvals/goals/issues` to `workspace/areas/projects/tasks/gates/routines/memory/artifacts/integrations`, with a staged migration that preserves developer velocity and avoids a full rewrite of the orchestration layer.

**Tech Stack:** Node 20, TypeScript, Express, React, Vite, Drizzle ORM, PostgreSQL/PGlite, Vitest, Playwright, pnpm monorepo

> **Status Update (2026-03-13):** The owner-first `Today + Routines` wave is now implemented. This includes daily notes, focus items, today aggregation, routine instances, the `/today` landing surface, the `/routines` management page, and the workspace-root redirect to `/today`.

---

## 1. Current Repository Analysis

This repo is already much more than a simple dashboard. It is a complete local-first control plane with four major layers:

### 1.1 Runtime and API

- `server/src/index.ts`
  Boots the server, selects embedded Postgres vs external Postgres, applies migrations, starts scheduler loops, backups, auth, and WebSocket live updates.
- `server/src/app.ts`
  Composes the Express app, middleware, auth actor resolution, API routes, and Vite/static UI serving.
- `server/src/routes/*.ts`
  HTTP surface for companies, agents, projects, issues, approvals, assets, costs, dashboard, secrets, access, health.
- `server/src/services/*.ts`
  Domain logic layer. This is where most of the reusable value lives.

Most important reusable services:

- `server/src/services/issues.ts`
  Core task engine. Already handles assignment, status transitions, execution metadata, comments, and wakeup behavior.
- `server/src/services/heartbeat.ts`
  Orchestrates agent wakeups and run lifecycle.
- `server/src/services/workspace-runtime.ts`
  Manages execution workspaces, runtime services, and project-local execution context. This is especially valuable for coding/project agents.
- `server/src/services/costs.ts`
  Cost ingestion and rollups.
- `server/src/services/activity.ts` and `activity-log.ts`
  Audit and event history.
- `server/src/services/agents.ts`
  Agent lifecycle, hierarchy, configuration, and runtime settings.

### 1.2 Database and State

- `packages/db/src/schema/*.ts`
  Canonical domain model.
- `packages/db/src/migrations/*.sql`
  Historical schema evolution.
- `packages/db/src/client.ts`, `migrate.ts`, `backup.ts`
  Runtime DB plumbing.

Most important schema files for the refactor:

- `packages/db/src/schema/companies.ts`
  Current root tenant object. Must be replaced by `workspaces`.
- `packages/db/src/schema/agents.ts`
  Already a strong model for hierarchical agents with adapter config and budgets.
- `packages/db/src/schema/issues.ts`
  Best candidate to preserve and reinterpret as `tasks`.
- `packages/db/src/schema/agent_runtime_state.ts`
  Good base for operational memory.
- `packages/db/src/schema/agent_task_sessions.ts`
  Good base for per-task continuity and contextual memory.
- `packages/db/src/schema/project_workspaces.ts`
  Useful for project execution resources, especially code and artifact workflows.

### 1.3 Shared Contracts

- `packages/shared/src/types/*.ts`
  Shared domain DTOs for UI and server.
- `packages/shared/src/validators/*.ts`
  Shared Zod-style request/response validation layer.
- `packages/shared/src/constants.ts`
  Enumerations and status vocabularies.
- `packages/shared/src/api.ts`
  Shared API path constants.

These packages must be updated in lockstep with DB and server changes.

### 1.4 UI

- `ui/src/App.tsx`
  Top-level route tree and global redirect logic.
- `ui/src/context/CompanyContext.tsx`
  Current company selection model. This will become `WorkspaceContext`.
- `ui/src/pages/*.tsx`
  Screen-level product surfaces.
- `ui/src/components/*.tsx`
  Reusable UI pieces for lists, dialogs, forms, sidebar, properties panels, kanban, comments, live runs.
- `ui/src/api/*.ts`
  Client wrappers over server endpoints.
- `ui/src/adapters/*.ts`
  Adapter-specific UI config forms. Important because the repo already supports Claude, Codex, Cursor, Gemini, OpenClaw gateway, process, and HTTP.

### 1.5 CLI and Local Operations

- `cli/src/index.ts`
  CLI entrypoint.
- `cli/src/commands/*`
  Onboarding, doctor, backup, worktree, heartbeat run, and control-plane commands.

The CLI does not need a full rewrite immediately, but command vocabulary should eventually align with `workspace`.

## 2. Findings Relevant to the New Direction

### 2.1 What already exists and should be preserved

- Local-first architecture with embedded Postgres fallback
- Hierarchical agent model
- Strong execution/task primitives
- Adapter registry and multi-provider agent support
- Cost controls and budget enforcement
- Run continuity via runtime state and task sessions
- Activity/audit logging
- Worktree and execution workspace support for code/project work

### 2.2 What already exists partially

- `gemini-local` adapter support already exists
- Session continuity already exists, but not a richer memory layer
- Assets already exist, but not a first-class artifact system
- MCP is discussed in docs, but not surfaced as a real integration control plane

### 2.3 What does not exist in the current product surface

- Personal `workspace` framing
- `areas` as stable life/work domains
- `routines` and recurring work primitives
- Rich `memory` beyond task/session runtime state
- First-class `artifacts`
- UI-based management for integrations, skills, rules, and MCP tooling
- WhatsApp or other messaging channels

## 3. Product Direction

The target product is:

`Paperclip as a single-user workspace operating system for AI agents`

This is not a collaboration suite and not a company simulator.

The owner model is:

- one human owner
- many hierarchical AI agents
- project-aware and life-aware planning
- model/provider routing based on cost and importance
- strong guardrails for sensitive actions

## 4. Target Domain Model

### 4.1 Root object

- `workspaces`
  - replaces `companies`
  - contains identity, budget, prefix, timezone, defaults, personal settings

### 4.2 Stable domains

- `areas`
  - examples: business, health, learning, finance, admin, relationships, content
  - ongoing domains, not finite projects

### 4.3 Bounded initiatives

- `projects`
  - finite efforts with outcomes
  - linked to one `area`
  - may optionally link to `outcomes`

### 4.4 Execution objects

- `tasks`
  - semantic rename and extension of `issues`
  - retain parent-child structure, assignee, execution metadata, run linkage
  - add `type`, `dueAt`, `scheduledFor`, `energy`, `focusScore`, simple dependencies

- `routines`
  - recurring templates that generate task instances

### 4.5 Agent layer

- `agents`
  - hierarchy remains
  - roles become functional, not corporate
  - examples: planner, coder, researcher, calendar assistant, finance ops, inbox triage, memory curator
  - each agent can use different adapter/model/budget policy

### 4.6 Guardrail layer

- `gates`
  - replaces `approvals`
  - governs sensitive actions instead of company politics
  - examples: send email, modify calendar, spend above threshold, use expensive model, mutate protected memory

### 4.7 Context and output layer

- `memory_items`
- `memory_links`
- `memory_snapshots`
- `artifacts`

These should allow compact reusable context packs that reduce token usage.

### 4.8 External tool layer

- `integration_connections`
- `integration_tools`
- `agent_tool_permissions`
- `skills`
- `rules`

## 5. Old to New Mapping

| Current | New | Action |
|---|---|---|
| `companies` | `workspaces` | rename and semantic replacement |
| `goals` | `areas` and optional `outcomes` | replace, not just rename |
| `issues` | `tasks` | preserve engine, rename surface, extend schema |
| `approvals` | `gates` | replace semantics, partial engine reuse |
| `board` | `owner` | rename auth/UI semantics |
| `org chart` | `agent hierarchy` | preserve structure, change language |
| `assets` | `artifacts` | extend to support summarized outputs |
| `agent_runtime_state` | `agent_memory_state` or keep internal name | preserve and extend |
| `agent_task_sessions` | task memory / task sessions | preserve and extend |

## 6. What to Keep vs Replace

### 6.1 Keep with minimal changes

- `server/src/services/issues.ts`
- `server/src/services/heartbeat.ts`
- `server/src/services/workspace-runtime.ts`
- `server/src/services/costs.ts`
- `server/src/services/activity.ts`
- `packages/db/src/schema/agents.ts`
- `packages/db/src/schema/agent_runtime_state.ts`
- `packages/db/src/schema/agent_task_sessions.ts`
- `packages/db/src/schema/project_workspaces.ts`
- `packages/adapters/*`
- `ui/src/adapters/*`

### 6.2 Replace or deeply refactor

- `packages/db/src/schema/companies.ts`
- `packages/db/src/schema/goals.ts`
- `packages/db/src/schema/approvals.ts`
- `packages/shared/src/types/company.ts`
- `packages/shared/src/types/goal.ts`
- `packages/shared/src/types/approval.ts`
- `packages/shared/src/validators/company.ts`
- `packages/shared/src/validators/goal.ts`
- `packages/shared/src/validators/approval.ts`
- `ui/src/context/CompanyContext.tsx`
- `ui/src/pages/Companies.tsx`
- `ui/src/pages/Goals.tsx`
- `ui/src/pages/Approvals.tsx`
- `ui/src/pages/CompanySettings.tsx`
- `ui/src/components/CompanySwitcher.tsx`
- `ui/src/components/CompanyRail.tsx`

## 7. Recommended Release Priorities

For the first real release of the new product, prioritize:

1. `workspace + areas + projects + tasks`
2. `advanced memory`
3. `UI for skills, rules, and integrations`

Do not prioritize these in the first release:

- WhatsApp
- marketplace/public sharing
- full plugin platform
- multi-user collaboration

## 8. Implementation Plan

### Task 1: Introduce Workspace Vocabulary and Compatibility Layer

**Files:**
- Create: `packages/db/src/schema/workspaces.ts`
- Create: `packages/shared/src/types/workspace.ts`
- Create: `packages/shared/src/validators/workspace.ts`
- Create: `server/src/routes/workspaces.ts`
- Create: `ui/src/api/workspaces.ts`
- Modify: `packages/db/src/schema/index.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `packages/shared/src/index.ts`
- Modify: `packages/shared/src/api.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/app.ts`
- Modify: `ui/src/App.tsx`
- Test: `server/src/__tests__/workspaces-routes.test.ts`

**Step 1: Write the failing test**

Add `server/src/__tests__/workspaces-routes.test.ts` covering:
- `GET /api/workspaces`
- `POST /api/workspaces`
- `GET /api/workspaces/:workspaceId`

Expected initial failure:
- route not found or missing schema/types

**Step 2: Implement parallel workspace route surface**

Add `workspaces` schema and route aliases without deleting `companies` yet.
The short-term goal is compatibility, not immediate removal.

**Step 3: Expose shared types and validators**

Export workspace DTOs and create/update validators from `packages/shared`.

**Step 4: Wire UI client**

Create `ui/src/api/workspaces.ts` and switch `ui/src/App.tsx` entry redirects to consume workspace vocabulary behind a compatibility layer.

**Step 5: Run the targeted test**

Run: `pnpm test:run -- server/src/__tests__/workspaces-routes.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/db/src/schema/workspaces.ts packages/shared/src/types/workspace.ts packages/shared/src/validators/workspace.ts server/src/routes/workspaces.ts server/src/routes/index.ts server/src/app.ts ui/src/api/workspaces.ts ui/src/App.tsx server/src/__tests__/workspaces-routes.test.ts
git commit -m "feat: add workspace vocabulary compatibility layer"
```

### Task 2: Replace Goal Hierarchy with Areas and Optional Outcomes

**Files:**
- Create: `packages/db/src/schema/areas.ts`
- Create: `packages/shared/src/types/area.ts`
- Create: `packages/shared/src/validators/area.ts`
- Create: `server/src/routes/areas.ts`
- Create: `server/src/services/areas.ts`
- Create: `ui/src/api/areas.ts`
- Create: `ui/src/pages/Areas.tsx`
- Modify: `packages/db/src/schema/index.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/services/index.ts`
- Modify: `ui/src/App.tsx`
- Test: `server/src/__tests__/areas-routes.test.ts`

**Step 1: Write the failing test**

Add route tests for:
- create area
- list areas by workspace
- update area

Expected initial failure:
- table/service/route missing

**Step 2: Implement minimal schema and service**

Add `areas` with fields:
- `id`
- `workspaceId`
- `name`
- `description`
- `color`
- `status`
- timestamps

**Step 3: Implement route surface**

Add CRUD endpoints under `/api/workspaces/:workspaceId/areas`.

**Step 4: Replace UI page stub**

Create `ui/src/pages/Areas.tsx` and route it from `ui/src/App.tsx`.

**Step 5: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/areas-routes.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/db/src/schema/areas.ts packages/shared/src/types/area.ts packages/shared/src/validators/area.ts server/src/routes/areas.ts server/src/services/areas.ts ui/src/api/areas.ts ui/src/pages/Areas.tsx server/src/__tests__/areas-routes.test.ts
git commit -m "feat: add workspace areas model"
```

### Task 3: Recast Issues as Tasks Without Losing the Execution Engine

**Files:**
- Create: `packages/shared/src/types/task.ts`
- Create: `packages/shared/src/validators/task.ts`
- Create: `ui/src/api/tasks.ts`
- Create: `ui/src/pages/Tasks.tsx`
- Modify: `packages/db/src/schema/issues.ts`
- Modify: `server/src/routes/issues.ts`
- Modify: `server/src/services/issues.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `ui/src/components/IssuesList.tsx`
- Modify: `ui/src/components/KanbanBoard.tsx`
- Modify: `ui/src/pages/Issues.tsx`
- Modify: `ui/src/pages/IssueDetail.tsx`
- Test: `server/src/__tests__/tasks-routes.test.ts`
- Test: `server/src/__tests__/issues-checkout-wakeup.test.ts`

**Step 1: Write the failing test**

Add a task-facing route test for:
- `GET /api/workspaces/:workspaceId/tasks`
- create task with parent
- transition task status

Expected initial failure:
- task routes/types absent

**Step 2: Extend issue schema minimally**

Add fields needed for the new model:
- `taskType`
- `dueAt`
- `scheduledFor`
- `energy`
- `focusScore`
- optional dependency metadata

Do not remove existing issue execution fields yet.

**Step 3: Add task-facing API aliases**

Preserve internal issue service reuse, but expose task vocabulary externally.

**Step 4: Update UI labels and screens**

Use `Tasks` and `Task Detail` in UI while continuing to reuse issue engine components.

**Step 5: Run focused tests**

Run:
- `pnpm test:run -- server/src/__tests__/tasks-routes.test.ts`
- `pnpm test:run -- server/src/__tests__/issues-checkout-wakeup.test.ts`

Expected: PASS

**Step 6: Commit**

```bash
git add packages/db/src/schema/issues.ts server/src/routes/issues.ts server/src/services/issues.ts packages/shared/src/types/task.ts packages/shared/src/validators/task.ts ui/src/api/tasks.ts ui/src/pages/Tasks.tsx ui/src/pages/Issues.tsx ui/src/pages/IssueDetail.tsx ui/src/components/IssuesList.tsx ui/src/components/KanbanBoard.tsx server/src/__tests__/tasks-routes.test.ts
git commit -m "feat: expose issues engine as task system"
```

### Task 4: Replace Approvals with Guardrail Gates

**Files:**
- Create: `packages/db/src/schema/gates.ts`
- Create: `packages/shared/src/types/gate.ts`
- Create: `packages/shared/src/validators/gate.ts`
- Create: `server/src/routes/gates.ts`
- Create: `server/src/services/gates.ts`
- Create: `ui/src/api/gates.ts`
- Create: `ui/src/pages/Gates.tsx`
- Modify: `packages/db/src/schema/index.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/services/index.ts`
- Modify: `ui/src/App.tsx`
- Test: `server/src/__tests__/gates-routes.test.ts`

**Step 1: Write the failing test**

Add tests for:
- create gate request
- approve gate
- reject gate
- enforce gate type values

Expected initial failure:
- route/service/schema missing

**Step 2: Implement gate schema**

Support gate types such as:
- `send_email`
- `modify_calendar`
- `high_cost_run`
- `protected_memory_write`
- `integration_access_grant`

**Step 3: Add route and service**

Re-use approval status semantics where helpful, but do not keep company-specific naming.

**Step 4: Add UI page**

Create a `Gates` page and route for pending and historical gate decisions.

**Step 5: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/gates-routes.test.ts`
Expected: PASS

**Step 6: Commit**

```bash
git add packages/db/src/schema/gates.ts packages/shared/src/types/gate.ts packages/shared/src/validators/gate.ts server/src/routes/gates.ts server/src/services/gates.ts ui/src/api/gates.ts ui/src/pages/Gates.tsx server/src/__tests__/gates-routes.test.ts
git commit -m "feat: replace approvals with action gates"
```

### Task 5: Rebuild Navigation and Owner Context Around Workspaces

**Files:**
- Create: `ui/src/context/WorkspaceContext.tsx`
- Create: `ui/src/components/WorkspaceSwitcher.tsx`
- Modify: `ui/src/context/CompanyContext.tsx`
- Modify: `ui/src/components/CompanySwitcher.tsx`
- Modify: `ui/src/components/CompanyRail.tsx`
- Modify: `ui/src/components/Layout.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Modify: `ui/src/App.tsx`
- Modify: `ui/src/lib/company-routes.ts`
- Test: `ui/src/lib/company-routes.test.ts`

**Step 1: Write the failing test**

Add or extend a route helper test for workspace-prefixed routes and default landing behavior.

Expected initial failure:
- workspace route helpers missing

**Step 2: Add workspace context wrapper**

Create a new context and adapt the existing company context to read from it during migration.

**Step 3: Rename navigation surfaces**

Main nav target shape:
- Today
- Areas
- Projects
- Tasks
- Agents
- Memory
- Artifacts
- Integrations
- Activity
- Settings

**Step 4: Keep compatibility exports temporarily**

Do not delete company-named components until all callers are migrated.

**Step 5: Run focused UI test and typecheck**

Run:
- `pnpm test:run -- ui/src/lib/company-routes.test.ts`
- `pnpm -r typecheck`

Expected: PASS

**Step 6: Commit**

```bash
git add ui/src/context/WorkspaceContext.tsx ui/src/components/WorkspaceSwitcher.tsx ui/src/context/CompanyContext.tsx ui/src/components/CompanySwitcher.tsx ui/src/components/CompanyRail.tsx ui/src/components/Layout.tsx ui/src/components/Sidebar.tsx ui/src/App.tsx ui/src/lib/company-routes.ts ui/src/lib/company-routes.test.ts
git commit -m "refactor: pivot UI shell from company to workspace"
```

### Task 6: Add Agent Role Routing and Cost-Aware Model Policies

**Files:**
- Create: `packages/shared/src/types/agent-policy.ts`
- Create: `packages/shared/src/validators/agent-policy.ts`
- Modify: `packages/db/src/schema/agents.ts`
- Modify: `server/src/services/agents.ts`
- Modify: `server/src/routes/agents.ts`
- Modify: `ui/src/components/AgentConfigForm.tsx`
- Modify: `ui/src/components/AgentProperties.tsx`
- Modify: `ui/src/pages/AgentDetail.tsx`
- Modify: `ui/src/pages/NewAgent.tsx`
- Test: `server/src/__tests__/agent-policy-routing.test.ts`

**Step 1: Write the failing test**

Add tests covering:
- agent policy persistence
- cheap-vs-premium routing metadata
- validation of default model policy fields

Expected initial failure:
- schema/validator missing

**Step 2: Extend agent schema**

Add policy fields such as:
- `roleKind`
- `importance`
- `defaultProvider`
- `defaultModel`
- `fallbackProvider`
- `fallbackModel`
- `maxCostPerRunCents`

**Step 3: Surface policy in UI**

Make policy editing explicit and easy in the agent form.

**Step 4: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/agent-policy-routing.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/agents.ts server/src/services/agents.ts server/src/routes/agents.ts ui/src/components/AgentConfigForm.tsx ui/src/components/AgentProperties.tsx ui/src/pages/AgentDetail.tsx ui/src/pages/NewAgent.tsx server/src/__tests__/agent-policy-routing.test.ts
git commit -m "feat: add cost-aware agent routing policies"
```

### Task 7: Build the First Real Memory Layer

**Files:**
- Create: `packages/db/src/schema/memory_items.ts`
- Create: `packages/db/src/schema/memory_links.ts`
- Create: `packages/db/src/schema/memory_snapshots.ts`
- Create: `packages/shared/src/types/memory.ts`
- Create: `packages/shared/src/validators/memory.ts`
- Create: `server/src/services/memory.ts`
- Create: `server/src/routes/memory.ts`
- Create: `ui/src/api/memory.ts`
- Create: `ui/src/pages/Memory.tsx`
- Modify: `packages/db/src/schema/index.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `server/src/services/index.ts`
- Modify: `server/src/routes/index.ts`
- Test: `server/src/__tests__/memory-routes.test.ts`

**Step 1: Write the failing test**

Cover:
- create memory item
- list memory items by scope
- generate compact snapshot for project/task scope

Expected initial failure:
- memory schema and route missing

**Step 2: Implement minimal schema**

Use fields like:
- `workspaceId`
- `scopeType`
- `scopeId`
- `kind`
- `title`
- `body`
- `summary`
- `importance`

**Step 3: Add snapshot generation service boundary**

Do not solve auto-summarization perfectly in V1. Add the persistence and API shape first.

**Step 4: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/memory-routes.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/memory_items.ts packages/db/src/schema/memory_links.ts packages/db/src/schema/memory_snapshots.ts packages/shared/src/types/memory.ts packages/shared/src/validators/memory.ts server/src/services/memory.ts server/src/routes/memory.ts ui/src/api/memory.ts ui/src/pages/Memory.tsx server/src/__tests__/memory-routes.test.ts
git commit -m "feat: add scoped workspace memory layer"
```

### Task 8: Upgrade Assets into Artifacts

**Files:**
- Create: `packages/shared/src/types/artifact.ts`
- Create: `packages/shared/src/validators/artifact.ts`
- Create: `server/src/services/artifacts.ts`
- Create: `server/src/routes/artifacts.ts`
- Create: `ui/src/api/artifacts.ts`
- Create: `ui/src/pages/Artifacts.tsx`
- Modify: `packages/db/src/schema/assets.ts`
- Modify: `packages/db/src/schema/issue_attachments.ts`
- Modify: `server/src/routes/assets.ts`
- Modify: `server/src/services/assets.ts`
- Modify: `server/src/services/index.ts`
- Modify: `server/src/routes/index.ts`
- Test: `server/src/__tests__/artifacts-routes.test.ts`

**Step 1: Write the failing test**

Add tests for:
- upload artifact metadata
- attach artifact to task
- list artifacts by project/task

Expected initial failure:
- artifact vocabulary absent

**Step 2: Extend asset schema**

Add semantic fields:
- `artifactType`
- `sourceKind`
- `summary`
- `workspaceScopeType`
- `workspaceScopeId`

**Step 3: Add artifact route layer**

Keep binary storage behavior from assets, but expose artifact-first semantics.

**Step 4: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/artifacts-routes.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/assets.ts packages/db/src/schema/issue_attachments.ts packages/shared/src/types/artifact.ts packages/shared/src/validators/artifact.ts server/src/services/artifacts.ts server/src/routes/artifacts.ts ui/src/api/artifacts.ts ui/src/pages/Artifacts.tsx server/src/__tests__/artifacts-routes.test.ts
git commit -m "feat: promote assets to first-class artifacts"
```

### Task 9: Add Integrations, Skills, and Rules Control Plane

**Files:**
- Create: `packages/db/src/schema/integration_connections.ts`
- Create: `packages/db/src/schema/agent_tool_permissions.ts`
- Create: `packages/shared/src/types/integration.ts`
- Create: `packages/shared/src/validators/integration.ts`
- Create: `server/src/services/integrations.ts`
- Create: `server/src/routes/integrations.ts`
- Create: `ui/src/api/integrations.ts`
- Create: `ui/src/pages/Integrations.tsx`
- Create: `ui/src/pages/Rules.tsx`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/services/index.ts`
- Test: `server/src/__tests__/integrations-routes.test.ts`

**Step 1: Write the failing test**

Cover:
- create integration connection
- list available tools for an integration
- assign tool permission to an agent

Expected initial failure:
- route/service/schema missing

**Step 2: Implement minimal integration registry**

Support initial integration types:
- `google_calendar`
- `notion`
- `gmail`

Do not implement WhatsApp yet.

**Step 3: Add UI shells**

Make it possible to inspect:
- configured integrations
- agent access
- skill documents
- rules/guardrails

**Step 4: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/integrations-routes.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/integration_connections.ts packages/db/src/schema/agent_tool_permissions.ts packages/shared/src/types/integration.ts packages/shared/src/validators/integration.ts server/src/services/integrations.ts server/src/routes/integrations.ts ui/src/api/integrations.ts ui/src/pages/Integrations.tsx ui/src/pages/Rules.tsx server/src/__tests__/integrations-routes.test.ts
git commit -m "feat: add integrations skills and rules control plane"
```

### Task 10: Add Routines and Today Planning

**Status:** Completed on 2026-03-13 as the owner-first `Today + Routines` wave. The implemented scope expanded beyond the original sketch to include daily notes, focus items, due routine instances, markdown-first note editing, and the default workspace landing route to `/today`.

**Files:**
- Create: `packages/db/src/schema/routines.ts`
- Create: `packages/shared/src/types/routine.ts`
- Create: `packages/shared/src/validators/routine.ts`
- Create: `server/src/services/routines.ts`
- Create: `server/src/routes/routines.ts`
- Create: `ui/src/api/routines.ts`
- Create: `ui/src/pages/Today.tsx`
- Modify: `ui/src/pages/Dashboard.tsx`
- Modify: `ui/src/components/Layout.tsx`
- Modify: `ui/src/App.tsx`
- Test: `server/src/__tests__/routines-routes.test.ts`

**Step 1: Write the failing test**

Cover:
- create routine
- generate scheduled task instance
- list due routine instances for today

Expected initial failure:
- schema/service missing

**Step 2: Implement routine schema and service**

Minimum fields:
- `workspaceId`
- `areaId`
- `name`
- `cronExpr` or recurrence config JSON
- `defaultTaskTemplate`
- `enabled`

**Step 3: Add Today page**

The first new landing page should show:
- scheduled tasks
- due tasks
- blocked tasks
- pending gates
- active agent issues

**Step 4: Run targeted tests**

Run: `pnpm test:run -- server/src/__tests__/routines-routes.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/routines.ts packages/shared/src/types/routine.ts packages/shared/src/validators/routine.ts server/src/services/routines.ts server/src/routes/routines.ts ui/src/api/routines.ts ui/src/pages/Today.tsx ui/src/pages/Dashboard.tsx server/src/__tests__/routines-routes.test.ts
git commit -m "feat: add routines and today planning"
```

### Task 11: Remove Company-Centric UI and Docs Debt

**Files:**
- Modify: `README.md`
- Modify: `doc/GOAL.md`
- Modify: `doc/PRODUCT.md`
- Modify: `doc/SPEC-implementation.md`
- Modify: `docs/start/core-concepts.md`
- Modify: `docs/start/architecture.md`
- Modify: `docs/api/*.md`
- Modify: `ui/src/pages/Companies.tsx`
- Modify: `ui/src/pages/Goals.tsx`
- Modify: `ui/src/pages/Approvals.tsx`
- Modify: `ui/src/pages/CompanySettings.tsx`
- Test: `tests/e2e/onboarding.spec.ts`

**Step 1: Write the failing e2e expectation**

Update onboarding/e2e assertions to look for `workspace` language instead of `company`.

Expected initial failure:
- old language still present

**Step 2: Rewrite product docs additively**

Do not delete history or strategic context blindly.
Update user-facing docs to reflect the workspace model.

**Step 3: Update remaining UI strings**

Remove visible company-role jargon from onboarding, pages, buttons, and empty states.

**Step 4: Run e2e and docs sanity checks**

Run:
- `pnpm test:e2e -- tests/e2e/onboarding.spec.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add README.md doc/GOAL.md doc/PRODUCT.md doc/SPEC-implementation.md docs/start/core-concepts.md docs/start/architecture.md docs/api ui/src/pages/Companies.tsx ui/src/pages/Goals.tsx ui/src/pages/Approvals.tsx ui/src/pages/CompanySettings.tsx tests/e2e/onboarding.spec.ts
git commit -m "docs: remove company-centric product framing"
```

### Task 12: Final Cleanup, Migration, and Verification

**Files:**
- Create: `packages/db/src/migrations/<next>_workspace_refactor.sql`
- Create: `server/src/__tests__/workspace-migration.test.ts`
- Modify: `packages/db/src/schema/index.ts`
- Modify: `packages/shared/src/index.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/services/index.ts`
- Modify: `ui/src/api/index.ts`
- Modify: `ui/src/components/Layout.tsx`

**Step 1: Write failing migration/compatibility test**

Cover:
- existing company rows migrate to workspaces
- existing issues remain readable as tasks
- agent associations survive migration

Expected initial failure:
- migration missing or data not preserved

**Step 2: Write migration**

Perform additive migration first.
Only delete legacy columns/tables after code reads the new shape.

**Step 3: Remove compatibility shims that are no longer needed**

Delete or retire `company`-named aliases only after tests pass.

**Step 4: Run full verification**

Run:
- `pnpm -r typecheck`
- `pnpm test:run`
- `pnpm build`

Expected:
- all commands pass

**Step 5: Commit**

```bash
git add packages/db/src/migrations packages/db/src/schema/index.ts packages/shared/src/index.ts server/src/routes/index.ts server/src/services/index.ts ui/src/api/index.ts ui/src/components/Layout.tsx server/src/__tests__/workspace-migration.test.ts
git commit -m "refactor: complete workspace migration and cleanup"
```

## 9. Recommended Sequencing Notes

- Do not start with WhatsApp.
- Do not start with public marketplace features.
- Do not delete `issues` internals before task aliases are proven.
- Do not delete `companies` paths until `workspaces` paths and UI are stable.
- Keep migrations additive for as long as possible.
- Prefer compatibility layers over a big-bang rewrite.
- The orchestration engine is the asset. The product model is what needs replacement.

## 10. Verification Checklist

Before claiming the refactor is complete, run:

```bash
pnpm -r typecheck
pnpm test:run
pnpm build
```

If a partial milestone is completed, run at minimum:

```bash
pnpm test:run -- <targeted-test-file>
pnpm -r typecheck
```

## 11. End State

The refactor is successful when all of the following are true:

- the root object is `workspace`, not `company`
- the UI reads as a personal workspace OS, not an AI corporation simulator
- agent hierarchy remains intact
- provider/model routing is explicit and cost-aware
- tasks, subtasks, and routines support real project and life management
- memory reduces repeated context/token cost
- artifacts capture reusable outputs
- integrations, skills, and rules are manageable from the UI
- the existing orchestration strengths of Paperclip are still intact
