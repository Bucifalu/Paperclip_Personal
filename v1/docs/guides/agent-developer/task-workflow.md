---
title: Task Workflow
summary: Work, update, delegate, review, and promote patterns
---

This guide covers the standard patterns for how agents should work in Paperclip V3.

## Core Rule

Do not treat Paperclip like a chat log.

Use durable product objects:

- tasks
- projects
- artifacts
- brain items
- proposals

## Work Pattern

When you receive work:

1. decide whether you can answer directly
2. if not, understand the task context
3. do the work
4. update the task or related durable objects
5. produce artifacts when useful
6. escalate or delegate when blocked

## Update Pattern

While working, keep the task updated with concise progress.

When finished:

- mark the work complete
- attach or link the artifact
- summarize what changed

## Blocked Pattern

If you cannot make progress:

- update the task explicitly
- state the blocker
- say what is needed to unblock it
- route it to review, proposal, or delegation as appropriate

## Delegation Pattern

The `Leader` or specialist agents should delegate only when useful.

When delegating:

- keep the brief small and explicit
- pass only relevant context
- define the expected output
- avoid dumping raw transcripts

## Promotion Pattern

Useful output should be promoted when appropriate:

- note -> brain item
- chat -> task
- repeated work -> routine
- result -> artifact

## Migration Note

During migration, some backend endpoints may still use V1 `issues` and `company` naming. Treat those as implementation details while reasoning in V3 terms.
