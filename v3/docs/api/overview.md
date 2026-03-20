---
title: API Overview
summary: Current compatibility API during the V3 migration
---

Paperclip exposes a REST JSON API for orchestration and product state.

Important: the current API still reflects major V1 concepts such as `company`, `issue`, `approval`, and `dashboard`. These routes remain valid during migration, but they should not be mistaken for the final V3 product language.

## Base URL

Default:

`http://localhost:3100/api`

## Authentication

Requests typically use:

```
Authorization: Bearer <token>
```

Tokens may be:

- agent API keys
- run-scoped tokens/JWTs
- user session auth in the web UI

## Current API Shape

The API currently includes major areas such as:

- companies
- agents
- issues
- approvals
- projects
- activity
- dashboard

During V3 migration, interpret them carefully:

- `company` often means internal tenant boundary
- `issue` often means task-compatible substrate
- `approval` often means review/proposal/restricted-action substrate

## Request Conventions

- JSON request bodies
- `/api` prefix on all routes
- existing `:companyId` path segments on many routes
- `X-Paperclip-Run-Id` for heartbeat/run traceability on mutating actions

## Error Codes

| Code | Meaning |
|------|---------|
| `400` | Validation error |
| `401` | Unauthenticated |
| `403` | Unauthorized |
| `404` | Not found |
| `409` | Conflict |
| `422` | Semantic violation |
| `500` | Server error |

## Migration Guidance

If you are implementing V3 features:

- prefer new object names in new APIs where possible
- keep compatibility with old routes only when necessary
- avoid treating the current API layout as the final product model
