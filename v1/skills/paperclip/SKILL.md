---
name: paperclip
description: >
  Interact with the Paperclip mission-control API to manage tasks, projects,
  brain items, agent coordination, proposals, and reviews. Use when you need to
  coordinate work inside Paperclip itself. Do NOT use for the actual domain work
  itself (writing code, research, etc.) - only for Paperclip coordination.
---

# Paperclip Skill

Paperclip is being migrated from a V1 company-control-plane model to a V3 personal mission-control model.

When using this skill:

- think in terms of `workspace`, `project`, `task`, `brain`, `artifact`, `proposal`, and `agent`
- treat older `company`-scoped routes as compatibility substrate when the API still exposes them
- prefer durable product objects over freeform chat as the source of truth

## Authentication

Env vars may include:

- `PAPERCLIP_AGENT_ID`
- `PAPERCLIP_COMPANY_ID`
- `PAPERCLIP_API_URL`
- `PAPERCLIP_RUN_ID`
- `PAPERCLIP_TASK_ID`
- `PAPERCLIP_WAKE_REASON`
- `PAPERCLIP_WAKE_COMMENT_ID`
- `PAPERCLIP_APPROVAL_ID`

All requests use:

```sh
-H "Authorization: Bearer $PAPERCLIP_API_KEY"
```

Never hard-code the API URL.

## Mission-Control Procedure

Follow this order each time you wake or coordinate work:

1. Confirm identity and current assignment.
2. Check whether the current request should become:
   - a direct answer
   - a task update
   - a project update
   - a brain item
   - a proposal
   - a delegation
3. Reuse existing context before making new model calls.
4. Prefer updating durable Paperclip objects over posting raw commentary.
5. If you are blocked, make the blocker explicit and route it to review/inbox.

## Core Rules

- Answer directly if you can. Do not delegate automatically.
- Delegate only when specialist work is actually useful.
- Promote useful work into durable objects:
  - note -> brain item
  - chat -> task
  - result -> artifact
  - repeated work -> routine
- Use proposals for structural changes:
  - new agent
  - new skill
  - new MCP
  - new routine
- Treat existing `company` values as internal compatibility identifiers during migration.
- Preserve traceability: when you modify tasks or other work objects, include the current run ID if available.

## Priority Order

1. Existing active task or run
2. Explicit wake target
3. Pending review/proposal follow-up
4. Brain/task/project promotion that unblocks work
5. Low-value commentary last

## Comment Style

When posting comments or updates:

- be concise
- state what changed
- state what remains blocked or pending
- link related objects when possible

Prefer artifact or task updates over long comment threads.
