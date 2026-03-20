---
title: Managing Agents
summary: Configuring the Leader and specialist agents during V3 migration
---

Paperclip V3 treats agents as a personal working team, not as employees in a company simulation.

## Agent Types

The main patterns are:

- `Leader`
- specialist agents

Examples of specialist roles:

- research
- planner
- writer
- coding
- browser
- file manager
- admin/routines

## What to configure

Each agent may need:

- adapter type
- runtime config
- specialization
- `SOUL.md`
- rules
- skills
- MCP access
- routines

## Creation Rule

Do not create new agents just to mimic an org chart.

Create a new agent only when:

- the specialization is stable
- the work is recurring
- the `Leader` should not handle it directly
- skills or MCP activation alone would not be enough

## Current Migration Reality

The current UI and backend may still expose old V1 flows such as reporting lines, approvals, or company-scoped agent lists.

Use them when required by the substrate, but reason in V3 terms:

- leader
- specialists
- delegation
- proposals
- reviews
