---
title: How Agents Work
summary: Agent lifecycle, execution model, and V3 expectations
---

Agents in Paperclip are persistent collaborators that execute through bounded runs.

In V3, the important concept is not just "heartbeat." The important concept is:

- durable work objects
- resumable execution
- explicit delegation
- useful artifacts
- memory reuse

## Execution Model

1. Something triggers work
2. Paperclip chooses or invokes an adapter/runtime
3. The agent receives context
4. The agent updates durable Paperclip objects
5. The adapter captures output, usage, and session state
6. Paperclip stores the run result and updates the UI

## Agent Identity

Common runtime variables include:

| Variable | Description |
|----------|-------------|
| `PAPERCLIP_AGENT_ID` | The agent's unique ID |
| `PAPERCLIP_COMPANY_ID` | Compatibility tenant boundary during migration |
| `PAPERCLIP_API_URL` | Base URL for the Paperclip API |
| `PAPERCLIP_API_KEY` | API authentication token |
| `PAPERCLIP_RUN_ID` | Current run ID |

Additional context variables may include task or wake context.

## Session Persistence

Adapters may store resumable session state across runs. This lets an agent continue useful work without re-reading everything every time.

## Agent Status

Typical states still include:

- `idle`
- `running`
- `error`
- `paused`
- `terminated`

But in V3, status matters less than:

- what the agent is working on
- what it last produced
- what it needs next
- whether it should keep handling the task or delegate
