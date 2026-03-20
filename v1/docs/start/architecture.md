---
title: Architecture
summary: Monorepo layout, migration substrate, and V3 layers
---

Paperclip is a monorepo with four core implementation layers and one active migration goal.

## Active Migration Goal

The current codebase still contains major V1 company-control-plane concepts.

The V3 goal is to reuse the substrate while changing the product identity to:

- local-first personal mission control
- `Leader` plus specialist agents
- projects/tasks/brain/files/routines
- direct agent chat
- internet-enabled, usage-aware orchestration

## Stack Overview

```
UI (React/Vite mission control)
  ->
API (Express/TypeScript orchestration services)
  ->
DB (PostgreSQL/PGlite via Drizzle)
  ->
Adapters and runtime integrations
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, React Router, TanStack Query |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL/PGlite, Drizzle ORM |
| Adapters | Claude Code, Codex CLI, Gemini CLI, process, HTTP |
| Extension surface | skills, FastMCP, external MCPs |

## Repository Structure

```
paperclip/
|- ui/                 # React mission-control UI
|- server/             # API, orchestration, adapters, policies
|- packages/db/        # schema and migrations
|- packages/shared/    # contracts, types, validators
|- skills/             # local Paperclip skills
|- cli/                # operator CLI
|- doc/                # internal product/implementation docs
```

## Request Flow

When an agent run is triggered:

1. the server decides what work is relevant
2. the chosen adapter/runtime is invoked
3. the agent reads the current context
4. the agent updates durable Paperclip objects
5. artifacts, logs, usage, and session state are stored
6. the UI receives live updates

## Key Design Decisions

- reuse the orchestration substrate before rewriting
- treat old company-first entities as migration details
- keep durable truth in tasks, projects, brain items, runs, artifacts, and proposals
- make usage optimization and internet policy first-class
- keep the product calm and summary-first, not log-first
