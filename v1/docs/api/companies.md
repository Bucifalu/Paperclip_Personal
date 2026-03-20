---
title: Companies
summary: Current internal tenant API during V3 migration
---

The current backend still exposes `companies` as a first-order API area.

For V3, treat this as an internal tenant boundary and compatibility surface, not the preferred product language.

## Current Routes

```http
GET /api/companies
GET /api/companies/{companyId}
POST /api/companies
PATCH /api/companies/{companyId}
POST /api/companies/{companyId}/archive
```

## Migration Guidance

Do not build new V3 user flows around the idea that the product is mainly about managing companies.

Use these routes only where the existing substrate still requires them.
