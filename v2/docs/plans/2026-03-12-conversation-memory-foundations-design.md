# Conversation + Memory Foundations Design

Date: 2026-03-12

## Goal

Add a direct conversational surface to Paperclip so the owner can talk to any agent, revisit past chats, and derive tasks or memory from those chats without forcing everything through task delegation.

## Product Shape

This wave introduces a first-class `Chats` surface.

Core rules:

- You can start a chat with any agent.
- The same agent can have multiple separate conversations.
- Conversations can be linked to a workspace area, project, or task, but they do not have to be.
- Chat is the human-facing interface.
- Task execution remains available, but it becomes an optional derivative action rather than the only interaction model.

## Scope

Included:

- chats list and thread view
- direct message sending to any agent
- multiple conversations per agent
- past chats, search, pin, archive, rename
- conversation summaries for recovery
- conversation links to project/task/area
- create task from chat
- save memory item from chat

Excluded:

- voice
- WhatsApp
- multi-user shared conversations
- advanced branching chat trees
- fully autonomous long-running delegations without explicit thread context

## Recommended Data Model

### `conversations`

Root chat thread.

Suggested fields:

- `id`
- `workspaceId`
- `agentId`
- `title`
- `status` (`active`, `archived`)
- `pinned`
- `areaId`
- `projectId`
- `taskId`
- `lastMessageAt`
- `createdAt`
- `updatedAt`

### `conversation_messages`

Messages and execution-visible thread events.

Suggested fields:

- `id`
- `conversationId`
- `role` (`user`, `agent`, `system`, `delegation_event`)
- `body`
- `runId`
- `toolSummaryJson`
- `costUsd`
- `createdAt`

### `conversation_summaries`

Compact thread summaries for recovery and token control.

Suggested fields:

- `id`
- `conversationId`
- `summary`
- `messageCount`
- `generatedAt`

### `conversation_memory_links`

Links from a conversation or message to downstream objects.

Suggested fields:

- `id`
- `conversationId`
- `messageId`
- `targetType` (`task`, `memory_item`, `project`, `artifact`)
- `targetId`
- `createdAt`

## Execution Model

Each conversation has one primary agent.

The owner sends a message to that agent. The agent may:

- respond directly
- run tools
- create or update a task
- write a memory item
- delegate in the background

The conversation UI should not default to raw logs. It should default to:

- user/agent messages
- summarized execution events
- linked outcomes

Raw runs stay accessible from the thread, but they are not the primary reading mode.

## UX Model

### Chats List

Sidebar behavior:

- `New chat`
- recent conversations
- pinned conversations
- archived conversations
- filters by agent, project, area
- search by title and summary

### Thread View

Primary panel:

- message list
- streaming agent response
- summarized execution events
- composer

Secondary panel:

- agent
- linked area/project/task
- conversation summary
- linked tasks/memory
- cost metadata

### Actions

Thread-level actions:

- rename
- pin/unpin
- archive/unarchive
- summarize

Message-level actions:

- create task
- save to memory
- link to project

## Context Recovery Strategy

When reopening an old conversation, the runtime should not resend the entire transcript by default.

Recovery payload should prefer:

- recent messages
- latest conversation summary
- linked memory items
- linked project/task metadata

This keeps chat usable and cost-aware.

## Risks

### Risk 1: Chat becomes another raw run viewer

Mitigation:

- keep execution event summaries separate from raw transcript
- only expose raw runs via explicit drill-down

### Risk 2: Conversations and tasks collapse into the same object

Mitigation:

- preserve a strict difference between `conversation` and `task`
- allow derivation from one to the other without forced coupling

### Risk 3: Token usage explodes

Mitigation:

- add summaries early
- prefer context recovery over full transcript replay

## Acceptance Criteria

- The owner can start a chat with any agent.
- The same agent can have multiple separate chats.
- Past chats are visible and searchable.
- A thread can be pinned, renamed, and archived.
- A thread can be linked to a project/task/area.
- A chat can create a task.
- A chat can save a memory item.
- Reopening a chat uses compact context recovery instead of full transcript replay.
