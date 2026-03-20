---
title: Managing Tasks
summary: Creating, routing, and reviewing work in V3
---

Tasks are the main durable work objects in Paperclip V3.

The current backend may still call them `issues`, but the product model should be task-first.

## What a task should hold

- objective
- status
- assignee
- plan
- delegated work
- artifacts
- review state

## Good task behavior

- keep tasks outcome-oriented
- delegate only when needed
- attach artifacts when work produces something real
- make blockers explicit
- promote useful outputs into memory or routines

## Avoid

- turning comments into the only record of work
- burying useful output in logs
- creating deep bureaucratic hierarchy for simple work
