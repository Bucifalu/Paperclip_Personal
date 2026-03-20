---
title: Mission Control Home
summary: Understanding the current summary surface during V3 migration
---

The current UI still includes a dashboard-shaped surface inherited from V1.

In V3, this surface should evolve into `Mission Control`.

## What the summary surface should eventually show

- active tasks
- blocked work
- running agents
- items waiting for review
- recent artifacts
- relevant memory
- usage/burn signals

## Current Reality

Today the backend and UI still expose dashboard data through company-scoped routes.

That remains a compatibility surface during migration, but the target user-facing identity should be mission control for one operator, not a board dashboard for a company.
