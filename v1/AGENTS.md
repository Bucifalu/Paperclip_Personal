# AGENTS.md

Guidance for Codex and all AI contributors working in this repository.

## 1. Purpose

Paperclip is being reframed as a `workspace-scoped personal mission control` under `V3.2`.

This repo contains substantial V1 company-control-plane code. Treat it as migration substrate.

> **V3.2 supersedes all earlier V3.1 direction where they conflict.**

The active implementation target is defined in:

1. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-design.md`
2. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-implementation-plan.md`
3. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md`

Supporting context (read when relevant to your task):

- `doc/DESIGN_SYSTEM.md`
- `doc/SPEC-implementation.md`
- `doc/GOAL.md`
- `doc/PRODUCT.md`
- `doc/DEVELOPING.md`
- `doc/DATABASE.md`
- `report/2026-03-14-paperclip-repo-analysis.md`

## 2. V3.2 Core Invariants

Internalize these before any implementation work.

### Workspace is the top-level scope

`Workspace` is the product language for the current `company` substrate.

- `company` may remain internally as a compatibility boundary
- new user-facing surfaces must use `workspace`-first language
- new API endpoints must prefer V3.2 object names: `workspace`, `conversation`, `project`, `task`, `artifact`, `memory`, `agent`, `proposal`, `routine`, `inbox`

### Leader is not default

`Leader` is a role assigned to a user-created agent. It is not a system primitive.

- do not assume a `Leader` exists in any new feature
- guard orchestration-only features behind a leader capability check
- the workspace must function in reduced mode without a `Leader`

### Conversations and Projects are both first-class

The product supports two parallel work modes:

- `Conversations`: freeform, independent, workspace-scoped
- `Projects`: structured execution with tasks, artifacts, threads, folder context

Do not collapse one into the other.

### Adaptation first

Default implementation posture:

1. reuse existing subsystem
2. rename or reframe existing subsystem
3. extend existing subsystem carefully
4. replace only when the existing shape is clearly wrong

High-risk areas — do not reimplement in parallel without an explicit decision:

- `server/src/services/heartbeat.ts`
- `server/src/services/issues.ts`
- `server/src/routes/access.ts`
- `server/src/services/workspace-runtime.ts`

### Capability-first delegation

When deciding how to route work to agents:

1. check whether `Leader` can handle it directly
2. check whether an existing agent can handle it
3. only then open an `Agent proposal` for a new specialist

Do not assume a fixed roster of specialists.

## 3. Read This Before Starting Implementation

For any Milestone 0 or framing task:

1. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-design.md`
2. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-implementation-plan.md`
3. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md`

For any schema/contract change, also read:

- `report/2026-03-14-paperclip-repo-analysis.md`
- `doc/SPEC-implementation.md`
- `packages/db/src/schema/index.ts`
- `packages/shared/src/types/`

For any UI change, also read:

- `doc/DESIGN_SYSTEM.md`

## 4. Tracker Discipline (Mandatory)

The file `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md` is the execution source of truth.

**Before starting a task:**

1. Read the tracker.
2. Find the matching task.
3. If no matching task exists, add one before writing code.
4. Set `Status` to `in_progress`.
5. Set `Owner` to `codex` (or your agent name).

**When finishing a task:**

Update all fields:

- `Status`: `done` (only after verification is complete)
- `Owner`
- `Files`
- `Verification`
- `Evidence`
- `Updated`

**When blocked:**

- Set `Status` to `blocked`
- Record the blocker in `Evidence`
- Update `Updated`

Do not silently finish work without updating the tracker.

Do not mark a milestone done until all child tasks are done.

## 5. Repo Map

- `server/`: Express REST API, orchestration services, adapters
- `ui/`: React + Vite mission-control UI
- `packages/db/`: Drizzle schema, migrations, PGlite/Postgres clients
- `packages/shared/`: shared types, constants, validators, API path constants
- `doc/`: product, implementation, and operational docs
- `doc/plans/v3.2/`: V3.2 active plans and tracker
- `skills/`: reusable agent skills distributed with the product

## 6. Dev Setup

Embedded PGlite is used in dev when `DATABASE_URL` is unset.

```sh
pnpm install
pnpm dev
```

Starts:

- API: `http://localhost:3100`
- UI: `http://localhost:3100` (served by API in dev middleware mode)

Quick checks:

```sh
curl http://localhost:3100/api/health
curl http://localhost:3100/api/companies
```

Reset local dev DB:

```sh
rm -rf data/pglite
pnpm dev
```

## 7. Database Change Workflow

When changing the data model:

1. Edit `packages/db/src/schema/*.ts`
2. Export new tables from `packages/db/src/schema/index.ts`
3. Generate migration:

```sh
pnpm db:generate
```

4. Validate compile:

```sh
pnpm -r typecheck
```

Notes:

- `packages/db/drizzle.config.ts` reads compiled schema from `dist/schema/*.js`
- `pnpm db:generate` compiles `packages/db` first

## 8. Contract Synchronization

When changing any API surface, schema, or shared type, update all impacted layers:

- `packages/db` schema and exports
- `packages/shared` types/constants/validators
- `server` routes/services
- `ui` API clients and pages

Changes that touch only one layer without updating the others will fail typecheck.

## 9. Engineering Rules

1. `company` is an internal compatibility boundary — do not extend company-first product language in new user-facing work.

2. `Leader` is a configurable agent role, not a system primitive — never hardcode it.

3. Keep contracts synchronized across db/shared/server/ui when anything changes.

4. Prefer additive migration over parallel reimplementation for the high-risk service areas listed in Section 2.

5. Keep plan docs dated and centralized in `doc/plans/v3.2/`.

6. Write activity log entries for mutations on product objects.

7. Return consistent HTTP errors: `400 / 401 / 403 / 404 / 409 / 422 / 500`.

8. Prefer calm, high-signal UI over noisy live telemetry.

9. Surface API failures in the UI — do not silently swallow errors.

10. The `Codex CLI` runtime is the default general-purpose execution runtime for this project.

## 10. Agent Identity Pack Contract

When creating or proposing agents in V3.2, the canonical identity files are:

- `AGENTS.md` — top-level runtime instruction entrypoint (this file for repo-level; per-agent for agent-level)
- `SOUL.md` — stable identity, tone, working style, decision posture
- `RULES.md` — hard constraints
- `TOOLS.md` — allowed tools and MCPs
- `ROUTINES.md` — recurring operating patterns
- `HEARTBEAT.md` — periodic-review behavior (only when the runtime pattern requires it)

These are agent configuration artifacts. They are not substitutes for product objects (projects, tasks, artifacts, memory items).

## 11. Verification Before Hand-off

Run this full check before claiming a task is done:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

If any command cannot be run, explicitly record what was skipped and why in the tracker `Evidence` field.

## 12. Definition of Done

A task is done when all are true:

1. Behavior matches the active V3.2 design and implementation plan.
2. Typecheck, tests, and build pass.
3. Contracts are synchronized across db/shared/server/ui.
4. The V3.2 tracker is updated with `Status`, `Files`, `Verification`, `Evidence`, and `Updated`.
5. Docs updated when user-facing behavior or commands change.
