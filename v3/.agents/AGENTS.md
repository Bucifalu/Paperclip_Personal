# AGENTS.md

Guidance for human and AI contributors working in this repository.

## 1. Purpose

Paperclip is being reframed for `V3` as a `local-first personal mission control` for digital work, project management, second-brain memory, and adaptive AI-agent orchestration.

This repo still contains substantial V1 company-control-plane code. Treat it as migration substrate, not as the target product identity.

The current implementation target is:

1. `doc/plans/2026-03-14-paperclip-v3-design.md`
2. `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`
3. `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
4. `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
5. `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`
6. `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`
7. `doc/DESIGN_SYSTEM.md`
8. `doc/plans/2026-03-14-paperclip-v3-implementation.md`
9. `doc/plans/2026-03-14-paperclip-v3-tracker.md`
10. `doc/SPEC-implementation.md`

## 2. Read This First

Before making changes, read in this order:

1. `doc/plans/2026-03-14-paperclip-v3-design.md`
2. `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`
3. `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
4. `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
5. `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`
6. `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`
7. `doc/DESIGN_SYSTEM.md`
8. `doc/plans/2026-03-14-paperclip-v3-implementation.md`
9. `doc/plans/2026-03-14-paperclip-v3-tracker.md`
10. `doc/GOAL.md`
11. `doc/PRODUCT.md`
12. `doc/SPEC-implementation.md`
13. `doc/DEVELOPING.md`
14. `doc/DATABASE.md`

`doc/SPEC.md` is older long-horizon context. Use it only as historical reference if it conflicts with the V3 design and implementation plan.

## 3. Repo Map

- `server/`: Express REST API and orchestration services
- `ui/`: React + Vite mission-control UI
- `packages/db/`: Drizzle schema, migrations, DB clients
- `packages/shared/`: shared types, constants, validators, API path constants
- `doc/`: product, implementation, and operational docs
- `skills/`: reusable agent skills distributed with the product

## 4. Dev Setup (Auto DB)

Use embedded PGlite in dev by leaving `DATABASE_URL` unset.

```sh
pnpm install
pnpm dev
```

This starts:

- API: `http://localhost:3100`
- UI: `http://localhost:3100` (served by API server in dev middleware mode)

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

## 5. Core Engineering Rules

1. Treat `company` as an internal compatibility boundary during migration.
Do not keep extending company-first product language unless it is required for compatibility with existing code. V3 product surfaces should be personal-workspace-first.

2. Keep contracts synchronized.
If you change schema/API behavior, update all impacted layers:
- `packages/db` schema and exports
- `packages/shared` types/constants/validators
- `server` routes/services
- `ui` API clients and pages

3. Preserve V3 orchestration invariants.
- `Leader` answers directly when possible
- `Leader` is for ambiguous judgment, not deterministic UI actions
- Delegation is explicit and bounded
- Direct specialist chat is allowed, but durable truth stays in product objects
- `Home`, `Projects`, and `Chat` are the primary V3 surfaces
- Artifacts matter more than raw transcripts
- Usage burn must be minimized across OAuth-authenticated runtimes
- Internet is enabled by default, but sensitive side effects need review

4. Prefer additive migration over rewrite-first edits.
This repo already has substantial orchestration, adapter, workspace, run, and document infrastructure. Reuse and reframe before replacing.

5. Do not replace strategic docs wholesale unless the new version clearly supersedes the old one.
Prefer precise rewrites of top-level direction docs and additive migration docs in `doc/plans/`.

6. Keep plan docs dated and centralized.
New plan documents belong in `doc/plans/` and should use `YYYY-MM-DD-slug.md` filenames.

7. Treat the V3 tracker as mandatory execution state.
Before starting implementation work, read `doc/plans/2026-03-14-paperclip-v3-tracker.md`.
Every implementation change must map to a tracker task. If the needed task does not exist yet, add it to the tracker before writing code.
When you start a task, update its status to `in_progress`.
Reference the active tracker task in your working notes, progress updates, and hand-off summary.
When you finish or block a task, update:
- `Status`
- `Owner`
- `Files`
- `Verification`
- `Evidence`
- `Updated`
Do not mark a task `done` without recording evidence.
Do not mark a milestone complete until every child task is complete.

## 6. Database Change Workflow

When changing data model:

1. Edit `packages/db/src/schema/*.ts`
2. Ensure new tables are exported from `packages/db/src/schema/index.ts`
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

## 7. Verification Before Hand-off

Run this full check before claiming done:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

If anything cannot be run, explicitly report what was not run and why.

## 8. API and Auth Expectations

- Base path: `/api`
- Single-user operator context is the primary product assumption for V3
- Existing board/company auth code may remain during migration, but new product semantics should prefer personal workspace / mission control language
- Agent access uses bearer API keys (`agent_api_keys`), hashed at rest
- Agent keys must not cross hidden tenant boundaries, even if `company` remains the internal substrate

When adding endpoints:

- preserve boundary checks on internal tenant data
- prefer V3 object language (`workspace`, `project`, `task`, `brain`, `agent`, `proposal`, `routine`) in new API surfaces
- write activity log entries for mutations
- return consistent HTTP errors (`400/401/403/404/409/422/500`)

## 9. UI Expectations

- Keep routes and nav aligned with available API surface
- The home surface should behave like mission control, not a board dashboard
- Surface failures clearly; do not silently ignore API errors
- Prefer calm, high-signal UI over noisy live telemetry

## 10. Definition of Done

A change is done when all are true:

1. Behavior matches the active V3 design/implementation docs
2. Typecheck, tests, and build pass
3. Contracts are synced across db/shared/server/ui
4. The V3 tracker is updated with status, verification, and evidence
5. Docs updated when behavior or commands change
