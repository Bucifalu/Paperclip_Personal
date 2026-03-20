---
title: Control-Plane Commands
summary: Current compatibility commands over the existing backend
---

These commands reflect the current backend surface during the V3 migration.

They remain useful, but many still use V1-shaped concepts such as:

- `company`
- `issue`
- `approval`
- `dashboard`

## Current Command Families

The CLI currently includes command families such as:

- `issue`
- `company`
- `agent`
- `approval`
- `activity`
- `dashboard`
- `heartbeat`

## Migration Guidance

Use these commands when you need to operate the current system.

When designing or documenting new V3 flows, prefer the target product language:

- `task` instead of `issue`
- `review/proposal` instead of blindly extending `approval`
- `mission control` instead of `dashboard`
- `personal workspace` instead of foregrounding `company`

## Example Compatibility Commands

```sh
pnpm paperclipai issue list
pnpm paperclipai issue get <issue-id>
pnpm paperclipai agent list
pnpm paperclipai dashboard get
pnpm paperclipai heartbeat run --agent-id <agent-id>
```

These commands are still valid because the backend substrate is mid-migration.
