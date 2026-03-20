---
title: Agent Structure
summary: Leader and specialist structure during V3 migration
---

Paperclip V3 should not center the product around an org-chart simulation.

The useful structure is simpler:

- one `Leader`
- a small set of specialists

## Recommended pattern

- `Leader` handles direct answers, planning, and routing
- specialists handle recurring focused work
- create additional layers only when clearly justified

## Migration Guidance

The backend may still expose reporting-line and org-tree fields. Use them only as compatibility mechanisms where required by the current substrate.
