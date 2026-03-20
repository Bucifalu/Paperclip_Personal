# Developing

This project can run fully in local development without setting up PostgreSQL manually.

During the V3 migration, the repo should be treated as:

- a real working codebase
- with significant V1 company-control-plane substrate
- being reframed into a local-first personal mission control

## Prerequisites

- Node.js 20+
- pnpm 9+

## Start Dev

From repo root:

```sh
pnpm install
pnpm dev
```

This starts:

- API server: `http://localhost:3100`
- UI: served by the API server in dev middleware mode

## One-Command Local Run

```sh
pnpm paperclipai run
```

This can bootstrap config if missing, run diagnostics, and start the server.

## Database in Dev

Leave `DATABASE_URL` unset for local development.

Paperclip will use embedded PostgreSQL/PGlite and store state under the default Paperclip home.

## Storage in Dev

Default storage provider is local disk.

## Worktree-local Instances

When developing from multiple worktrees, do not share one embedded database across them.

Use the existing worktree helpers to create isolated Paperclip instances per worktree.

## Current Migration Guidance

When working on V3:

- reuse orchestration substrate before replacing it
- do not expand company-first product semantics unless required for compatibility
- prefer V3 language in docs, UI, and new contracts:
  - mission control
  - project
  - task
  - brain
  - artifact
  - proposal
  - routine
  - leader
  - specialist agent

## Local Runtime Reality

Today the repo already has strong support for local agent runtimes and workspace-aware execution.

That includes current adapters and worktree strategies. These should be reused as the execution substrate for V3.

## Secrets in Dev

Agent env vars support secret references and local encryption-backed storage.

Use the existing secrets workflow rather than reintroducing inline secret sprawl.

## Health Checks

In another terminal:

```sh
curl http://localhost:3100/api/health
curl http://localhost:3100/api/companies
```

The `/api/companies` route still exists because the backend substrate is mid-migration.

## Verification

Before claiming work complete:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

Run end-to-end coverage when UI/orchestration changes are substantial.
