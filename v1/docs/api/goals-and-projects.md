---
title: Goals and Projects
summary: Current project-oriented API during V3 migration
---

Projects remain an important V3 object.

Goals, however, are part of the older V1 framing and should not dominate the V3 product model.

## Current Routes

```http
GET /api/companies/{companyId}/goals
GET /api/goals/{goalId}
POST /api/companies/{companyId}/goals
PATCH /api/goals/{goalId}

GET /api/companies/{companyId}/projects
GET /api/projects/{projectId}
POST /api/companies/{companyId}/projects
PATCH /api/projects/{projectId}
POST /api/projects/{projectId}/workspaces
GET /api/projects/{projectId}/workspaces
PATCH /api/projects/{projectId}/workspaces/{workspaceId}
DELETE /api/projects/{projectId}/workspaces/{workspaceId}
```

## Migration Guidance

- keep projects as a primary V3 concept
- treat goals as optional compatibility structure during migration
- keep workspaces tied to projects because they are valuable for local execution
