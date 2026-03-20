---
title: Issues
summary: Current task-compatible API during V3 migration
---

The current backend still uses `issues` as the durable work object.

For V3, interpret `issues` as the current task-compatible substrate while the richer task/delegation/artifact model is implemented.

## Current Routes

```http
GET /api/companies/{companyId}/issues
GET /api/issues/{issueId}
POST /api/companies/{companyId}/issues
PATCH /api/issues/{issueId}
POST /api/issues/{issueId}/checkout
POST /api/issues/{issueId}/release
GET /api/issues/{issueId}/comments
POST /api/issues/{issueId}/comments
GET /api/issues/{issueId}/documents
GET /api/issues/{issueId}/documents/{key}
PUT /api/issues/{issueId}/documents/{key}
GET /api/issues/{issueId}/documents/{key}/revisions
DELETE /api/issues/{issueId}/documents/{key}
POST /api/companies/{companyId}/issues/{issueId}/attachments
GET /api/issues/{issueId}/attachments
GET /api/attachments/{attachmentId}/content
DELETE /api/attachments/{attachmentId}
```

## Current Meaning

This area already carries important V3-like behavior:

- durable work ownership
- comments
- documents
- attachments
- checkout/release

## Migration Guidance

As V3 evolves:

- think `task`, not `issue`
- keep artifacts first-class
- keep checkout semantics where single active ownership still matters
- avoid centering the experience on raw comment threads alone
