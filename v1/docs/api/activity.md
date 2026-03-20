---
title: Activity
summary: Activity and audit surfaces during V3 migration
---

Paperclip records mutations in an activity log.

The current implementation still exposes activity through company-scoped routes. That is acceptable during migration, but the long-term meaning is broader than company audit alone.

## Current Route

```
GET /api/companies/{companyId}/activity
```

## Typical Uses

- inspect task history
- inspect agent changes
- inspect proposal/review actions
- debug unexpected state changes

## Current Filters

Common filters include:

- actor agent
- entity type
- entity id

## Migration Guidance

Treat the current activity surface as a durable history stream for the personal mission-control system, even if the route shape is still V1.
