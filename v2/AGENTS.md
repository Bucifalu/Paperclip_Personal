# AGENTS.md

Guidance for human and AI contributors working in this repository.

## 1. Purpose

Paperclip is being refactored from a company control plane into a single-user workspace OS for AI agents.

The current direction is defined in `NEW_PAPERCLIP_PLAN.md`.

This file is the canonical contributor guide during the migration.
`CLAUDE.md` now exists as an explicit Claude Code handoff document because it was specifically requested.

## 2. Read This First

Before making changes, read in this order:

1. `NEW_PAPERCLIP_PLAN.md`
2. `doc/DEVELOPING.md`
3. `doc/DATABASE.md`
4. `doc/GOAL.md`
5. `doc/PRODUCT.md`
6. `doc/SPEC-implementation.md`
7. `docs/plans/2026-03-13-today-routines-owner-first-design.md`
8. `docs/plans/2026-03-13-copper-command-deck-design.md`
9. `docs/plans/2026-03-13-copper-command-deck.md`

Document status:
- `NEW_PAPERCLIP_PLAN.md` is the active source of truth for the workspace refactor.
- `doc/GOAL.md`, `doc/PRODUCT.md`, and `doc/SPEC-implementation.md` are legacy company-centric context.
- When legacy docs conflict with the workspace plan, follow `NEW_PAPERCLIP_PLAN.md`.
- The active owner-facing `Today` work should follow the `Today + Routines owner-first` and `Copper Command Deck` docs under `docs/plans/`.

## 3. Repo Map

- `server/`: Express REST API, auth, orchestration services, live updates
- `ui/`: React + Vite operator UI
- `packages/db/`: Drizzle schema, migrations, DB clients
- `packages/shared/`: shared types, validators, constants, API contracts
- `cli/`: local control-plane CLI
- `doc/`: legacy product/docs plus operational references

## 4. Current Product Reality

The repo is in transition.

What is already moving to the new model:
- `workspaces` API surface over the existing company model
- `areas`
- `tasks` as the canonical UI/API surface over `issues`
- `projects.areaId`

What is still legacy internally:
- most DB/storage primitives remain company-scoped
- many server routes still use `/companies/:companyId/...`
- approvals, goals, and some docs still use company/corporate language

Treat this as an intentional compatibility phase, not a contradiction to “fix” with random renames.

## 5. Core Engineering Rules

1. Prefer workspace-first naming for all new user-facing work.
- New UI, docs, routes, helpers, and contracts should say `workspace`, `tasks`, `agent hierarchy`, `owner`, `Workspace Lead`, etc.

2. Compatibility over churn.
- It is acceptable to keep company-scoped internals when they are still the stable implementation primitive.
- Do not do gratuitous mass-renames of server/service/database symbols unless the task actually requires it.

3. Do not introduce new corporate semantics.
- Do not add new `CEO`, `board`, `company mission`, `org chart`, or similar framing in UI, docs, onboarding, or new APIs.
- Existing legacy surfaces may remain temporarily, but new work must not deepen that model.

4. Keep contracts synchronized.
- If you change schema/API behavior, update all impacted layers:
- `packages/db`
- `packages/shared`
- `server`
- `ui`

5. Preserve control-plane invariants.
- Single-assignee task model
- Atomic issue/task checkout semantics
- Budget hard-stop auto-pause behavior
- Activity logging for mutating actions

6. Do not replace strategic docs wholesale unless asked.
- Prefer additive or targeted updates.
- During the migration, update `AGENTS.md` and `NEW_PAPERCLIP_PLAN.md` first when contributor guidance changes.

## 6. Data Model Guidance

- New product concepts should be modeled as `workspace`-first where feasible.
- Existing company-scoped tables/services may be reused as compatibility layers.
- Avoid adding new tables or APIs that hard-code corporate assumptions.

Current mapping direction:
- `companies` -> `workspaces`
- `issues` -> `tasks`
- `org chart` -> `agent hierarchy`
- `board approvals` -> eventually `gates` / owner approvals

## 7. UI Expectations

- Keep routes and navigation aligned with the new canonical surface:
- `/workspaces`
- `/today`
- `/routines`
- `/workspace/settings`
- `/agent-hierarchy`
- `/chats`
- Prefer `/today` as the default owner-first workspace landing surface when touching root redirects or primary navigation.
- Keep legacy `/companies`, `/company/settings`, `/org` only as compatibility redirects when needed.
- Use workspace selection context for active UI flows.
- Surface API failures clearly; do not silently ignore them.
- Use chat-first copy where relevant: `Chats`, `Past chats`, `Create task`, `Save to memory`.

## 8. API and Auth Expectations

- Base path: `/api`
- Board auth may still exist internally; prefer `owner` wording in user-facing copy where touched
- Agent API keys remain scoped to their owning compatibility boundary and must not cross tenants

When adding endpoints:
- apply the correct access checks
- enforce actor permissions
- write activity log entries for mutations
- return consistent HTTP errors (`400/401/403/404/409/422/500`)

## 9. Database Change Workflow

When changing the data model:

1. Edit `packages/db/src/schema/*.ts`
2. Export new schema from `packages/db/src/schema/index.ts`
3. Generate migrations:

```sh
pnpm db:generate
```

4. Re-run compile/typecheck:

```sh
pnpm -r typecheck
```

Notes:
- `packages/db/drizzle.config.ts` reads compiled schema from `dist/schema/*.js`
- `pnpm db:generate` compiles `packages/db` first

## 10. Verification Before Hand-off

Run the strongest verification the environment allows before claiming completion:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

If a command cannot be run or fails for a pre-existing reason:
- say exactly what command was run
- say exactly what failed
- separate new failures from known legacy failures

## 11. Definition of Done

A change is done when all are true:

1. It moves the repo toward the workspace OS plan or safely maintains compatibility during that migration
2. Contracts are synchronized across db/shared/server/ui where applicable
3. Verification has been run and reported honestly
4. Contributor-facing docs are updated when the workflow or product framing changes
