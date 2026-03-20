# Paperclip

Paperclip is being rebuilt as a `local-first personal mission control` for digital work.

It is designed to help one person work with multiple AI agents in parallel, turn ideas into projects and tasks, keep a reusable second brain, manage files and documents, and optimize model/runtime usage across tools like `Gemini CLI`, `Codex CLI`, and `Claude Code`.

## What Paperclip V3 Is

Paperclip V3 is not "an autonomous company OS."

It is:

- a `mission control` home for your work
- a `Leader` agent that can answer, delegate, and propose changes
- a team of `specialist agents`
- a `second brain` for notes, sources, summaries, and reusable context
- a `project and task` system tied to real outputs
- a `direct chat` surface with any chosen agent
- a `usage-aware` orchestration layer that routes work across local runtimes
- an `internet-enabled` assistant with search and bounded browser access

## Core Product Loop

Paperclip V3 is built around one loop:

`capture -> clarify -> structure -> delegate -> execute -> review -> store -> reuse`

In practice, that means:

- a note can become a brain item
- a brain item can become a task
- a task can become a delegated run
- a run produces artifacts
- valuable artifacts are distilled back into memory

## Who It Is For

The product should work well for:

- founders and CEOs
- engineers
- students
- researchers
- anyone coordinating digital work, projects, notes, files, and AI help from one place

The product should not fork into separate products per persona. It should expose one strong set of primitives and different packs, routines, and agent setups on top.

## Core Surfaces

Paperclip V3 centers on:

- `Home / Mission Control`
- `Projects`
- `Tasks`
- `Brain`
- `Files`
- `Agents`
- `Routines`

## Agent Model

Paperclip V3 supports:

- one adaptive `Leader`
- multiple specialist agents
- direct chat with selected agents
- explicit delegations and runs
- mixed-initiative agent messaging
- proposals for new agents, skills, MCPs, and routines

The `Leader` should:

- answer directly when possible
- delegate only when useful
- activate trusted local capabilities automatically
- ask for review when cost, burn, or risk rises

## Usage Optimization

Usage control is a first-class part of the product.

The intended local runtime mix is:

- `Gemini CLI` for cheap/simple work
- `Codex CLI` for reliable medium-to-heavy work
- `Claude Code` for deep work where quality and efficient context matter

Paperclip should optimize:

- routing
- escalation
- context compression
- cached reuse before new calls
- burn control by agent, task, project, and day

## Internet Access

Internet is enabled by default in V3.

The product should support:

- configurable search providers
- source capture
- bounded browser execution
- review gates for sensitive side effects like login, submit, publish, send, purchase, or delete

## Local-First, Remote-Capable

The primary mode is local-first.

The near-term extension is self-hosted access over Tailscale without changing the product model.

## Current Repo Status

This repository still contains major V1 company-control-plane infrastructure.

That is intentional: V3 is expected to reuse large parts of the existing substrate:

- orchestration services
- adapter system
- workspaces/worktrees
- run/session handling
- documents/assets
- live events
- local-first deployment

The target product direction is documented in:

- `doc/plans/2026-03-14-paperclip-v3-design.md`
- `doc/plans/2026-03-14-paperclip-v3-implementation.md`

## Quickstart

```bash
pnpm install
pnpm dev
```

This starts the API server at `http://localhost:3100`. An embedded PostgreSQL database is created automatically if `DATABASE_URL` is unset.

> Requirements: Node.js 20+, pnpm 9+
