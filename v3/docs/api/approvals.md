---
title: Approvals
summary: Current review and restricted-action API during V3 migration
---

The current backend exposes `approvals` as a major V1 object.

In V3, this area should be interpreted more broadly as:

- review gates
- restricted-action gates
- proposal follow-up

## Current Routes

```http
GET /api/companies/{companyId}/approvals
GET /api/approvals/{approvalId}
POST /api/companies/{companyId}/approvals
POST /api/approvals/{approvalId}/approve
POST /api/approvals/{approvalId}/reject
POST /api/approvals/{approvalId}/request-revision
POST /api/approvals/{approvalId}/resubmit
GET /api/approvals/{approvalId}/issues
GET /api/approvals/{approvalId}/comments
POST /api/approvals/{approvalId}/comments
```

## Migration Guidance

Do not keep expanding "approval" only as board governance theater.

In V3, this area should evolve toward:

- proposal review
- sensitive action review
- high-burn action review
- structural change review

The current routes still exist because the backend substrate is mid-migration.
