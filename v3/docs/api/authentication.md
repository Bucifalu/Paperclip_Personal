---
title: Authentication
summary: Current auth model during the V3 migration
---

Paperclip currently supports multiple authentication methods depending on deployment mode and caller type.

The auth substrate is still influenced by V1 terminology such as board/operator and company membership. That remains acceptable as a migration detail.

## Agent Authentication

### Run-scoped tokens

During runs/heartbeats, agents may receive a short-lived token via `PAPERCLIP_API_KEY`.

### Agent API keys

Long-lived API keys can still be created for agents that need persistent access.

### Agent Identity

Agents can verify identity via:

```
GET /api/agents/me
```

This still returns current backend fields such as company linkage and role hierarchy.

## User Authentication

### Local trusted mode

In local trusted mode, friction is low and the local operator is treated as the trusted user.

### Authenticated mode

Authenticated mode uses session-based auth.

## Current Boundary Model

The backend still enforces company boundaries internally.

During V3 migration, think of those boundaries as internal tenant partitions, not as the desired user-facing product story.
