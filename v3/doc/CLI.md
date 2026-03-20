# CLI Reference

Paperclip CLI currently serves two roles during the V3 migration:

- local instance setup and diagnostics
- compatibility access to the existing API and orchestration substrate

The CLI still exposes many V1-shaped commands (`company`, `issue`, `approval`, `dashboard`). Treat those as current implementation surfaces, not as the long-term V3 product language.

## Base Usage

Use repo script in development:

```sh
pnpm paperclipai --help
```

Bootstrap and run locally:

```sh
pnpm paperclipai run
```

## Current CLI Reality

Today the CLI still reflects the underlying V1 substrate:

- `company`
- `issue`
- `approval`
- `dashboard`
- `agent`

During V3 migration, interpret them like this:

- `company` -> hidden/internal tenant boundary
- `issue` -> task-shaped compatibility surface
- `approval` -> review/proposal/restricted-action compatibility surface
- `dashboard` -> old summary surface that should evolve toward mission control

## Global Options

All client commands support:

- `--data-dir <path>`
- `--api-base <url>`
- `--api-key <token>`
- `--context <path>`
- `--profile <name>`
- `--json`

Many existing commands also require `--company-id <id>` because the current backend is still company-scoped internally.

## Context Profiles

Store local defaults in context:

```sh
pnpm paperclipai context set --api-base http://localhost:3100 --company-id <company-id>
pnpm paperclipai context show
pnpm paperclipai context list
pnpm paperclipai context use default
```

Use env vars for secrets where possible.

## Current Compatibility Commands

The current CLI still includes commands such as:

- `company list`
- `issue list`
- `issue create`
- `agent list`
- `approval list`
- `dashboard get`
- `heartbeat run`

These remain useful while migrating, but new product thinking should favor:

- personal workspace
- project
- task
- brain
- agent
- routine
- proposal

instead of extending company-first language further.

## Agent Local CLI Setup

The `agent local-cli` path remains important during migration because it installs Paperclip skills for local runtimes like Claude Code and Codex.

This is still one of the fastest ways to bind a local CLI runtime to Paperclip for testing and development.

## Local Storage Defaults

Default local instance root is:

- `~/.paperclip/instances/default`

This contains config, embedded DB, logs, storage, and local secrets state.

## Migration Guidance

If you are adding new CLI features for V3:

- prefer new terminology where possible
- keep compatibility with existing backend routes only when necessary
- avoid deepening the product dependency on `company`, `board`, and approval-centric language
