---
title: Secrets
summary: Secret management API during V3 migration
---

Paperclip supports encrypted secrets that agents can reference in runtime configuration.

This remains a valid V3 capability even though the current route layout is still company-scoped internally.

## Current Routes

```http
GET /api/companies/{companyId}/secrets
POST /api/companies/{companyId}/secrets
PATCH /api/secrets/{secretId}
```

## Migration Guidance

Keep using secret references instead of inline values in agent/runtime config.

This area should remain largely stable across the V3 migration.
