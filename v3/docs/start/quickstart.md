---
title: Quickstart
summary: Get Paperclip running locally in minutes
---

Get Paperclip running locally in under 5 minutes.

## Quick Start

```sh
pnpm install
pnpm dev
```

This starts the API server and UI at [http://localhost:3100](http://localhost:3100).

No external database is required. Paperclip uses an embedded PostgreSQL/PGlite setup by default.

## Optional Bootstrap Command

```sh
pnpm paperclipai run
```

This can auto-onboard config if needed, run health checks, and start the server.

## What To Try First

Once Paperclip is running:

1. Open the UI
2. Treat the current app as migration substrate for V3, not final product shape
3. Create or inspect an agent config for Claude Code, Codex, or Gemini
4. Open the V3 design docs in `doc/plans/`
5. Start implementing the mission-control shell, task model, and brain layer

## Read Next

- [What is Paperclip?](/start/what-is-paperclip)
- [Core Concepts](/start/core-concepts)
- [Architecture](/start/architecture)
