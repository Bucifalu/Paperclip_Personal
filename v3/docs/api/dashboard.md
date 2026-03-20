---
title: Dashboard
summary: Current summary endpoint during V3 migration
---

The current backend exposes a dashboard summary endpoint.

In V3, this summary surface should evolve into `Mission Control`.

## Current Route

```http
GET /api/companies/{companyId}/dashboard
```

## Current Uses

Today it provides summary metrics such as:

- agent status counts
- task status counts
- stale work
- cost summary
- recent activity

## Migration Guidance

Use the route as a compatibility surface, but the target UX should shift toward:

- inbox
- active tasks
- running agents
- proposals and reviews
- relevant memory
- usage signals
