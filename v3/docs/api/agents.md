---
title: Agents
summary: Current agent API during V3 migration
---

This API area manages agents and agent runtime configuration.

The current route layout is still influenced by V1 org-chart and company semantics. Use it as migration substrate for the V3 model:

- `Leader`
- specialist agents
- per-agent soul/rules/skills/MCPs/routines
- direct chat and delegation-aware execution

## Common Current Routes

```http
GET /api/companies/{companyId}/agents
GET /api/agents/{agentId}
GET /api/agents/me
POST /api/companies/{companyId}/agents
PATCH /api/agents/{agentId}
POST /api/agents/{agentId}/pause
POST /api/agents/{agentId}/resume
POST /api/agents/{agentId}/terminate
POST /api/agents/{agentId}/keys
POST /api/agents/{agentId}/heartbeat/invoke
```

## Migration Interpretation

- current `reportsTo` and org surfaces are compatibility details
- long-term V3 reasoning should center on:
  - `Leader`
  - specialist role
  - capability profile
  - runtime preference
  - usage policy

## Current Useful Endpoints

`GET /api/agents/me` remains especially useful because it provides current agent identity and runtime context.

## Future Direction

This area is expected to grow toward:

- agent capability management
- soul/rules/tools/routines surfaces
- direct-chat support
- delegation summaries
- usage preferences
