---
title: Costs
summary: Current usage and burn API during V3 migration
---

The current backend still exposes cost reporting through company-shaped routes.

In V3, the product framing should shift from "company budgets" toward:

- usage visibility
- burn optimization
- runtime routing policy
- per-agent and per-task control

## Current Routes

```http
POST /api/companies/{companyId}/cost-events
GET /api/companies/{companyId}/costs/summary
GET /api/companies/{companyId}/costs/by-agent
GET /api/companies/{companyId}/costs/by-project
PATCH /api/companies/{companyId}
PATCH /api/agents/{agentId}
```

## Migration Guidance

The existing routes are useful, but the V3 product story should be:

- usage-aware orchestration
- cheap-to-expensive escalation
- per-agent runtime preference
- burn control

not only monthly company budget dashboards.
