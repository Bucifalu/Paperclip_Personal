# Conversation + Memory Foundations Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add direct multi-thread chat with any agent, searchable past chats, compact conversation summaries, and first-step conversions from chat into tasks and memory.

**Architecture:** Introduce new conversation tables and API routes, keep execution reuse through the existing heartbeat/run engine, and build a chat-first UI that surfaces summarized execution events instead of raw logs by default. Preserve the existing task engine and extend it by linking chats to tasks and memory rather than replacing it.

**Tech Stack:** TypeScript, React, Vite, Express, Drizzle ORM, PostgreSQL, Vitest, pnpm monorepo

---

### Task 1: Add Conversation Data Model and Shared Contracts

**Files:**
- Create: `packages/db/src/schema/conversations.ts`
- Create: `packages/db/src/schema/conversation_messages.ts`
- Create: `packages/db/src/schema/conversation_summaries.ts`
- Create: `packages/db/src/schema/conversation_memory_links.ts`
- Modify: `packages/db/src/schema/index.ts`
- Create: `packages/db/src/migrations/0031_conversation_memory_foundations.sql`
- Create: `packages/shared/src/types/conversation.ts`
- Create: `packages/shared/src/validators/conversation.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `packages/shared/src/index.ts`
- Test: `packages/db/src/schema/conversations.test.ts`

**Step 1: Write the failing test**

Cover:
- conversation record shape
- conversation message record shape
- summary and memory-link exports available from shared/db indexes

Expected initial failure:
- schema/types missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/db exec vitest run src/schema/conversations.test.ts`
Expected: FAIL because schema/export files do not exist yet

**Step 3: Write minimal implementation**

Add:
- `conversations`
- `conversation_messages`
- `conversation_summaries`
- `conversation_memory_links`

Use workspace-first naming and keep links optional:
- `workspaceId`
- `agentId`
- `areaId`
- `projectId`
- `taskId`

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/db exec vitest run src/schema/conversations.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/conversations.ts packages/db/src/schema/conversation_messages.ts packages/db/src/schema/conversation_summaries.ts packages/db/src/schema/conversation_memory_links.ts packages/db/src/schema/index.ts packages/db/src/migrations/0031_conversation_memory_foundations.sql packages/shared/src/types/conversation.ts packages/shared/src/validators/conversation.ts packages/shared/src/types/index.ts packages/shared/src/validators/index.ts packages/shared/src/index.ts packages/db/src/schema/conversations.test.ts
git commit -m "feat: add conversation memory data model"
```

### Task 2: Add Conversation Routes and Service

**Files:**
- Create: `server/src/services/conversations.ts`
- Create: `server/src/routes/conversations.ts`
- Modify: `server/src/services/index.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/app.ts`
- Test: `server/src/__tests__/conversations-routes.test.ts`

**Step 1: Write the failing test**

Cover:
- create conversation for a workspace and agent
- list conversations for a workspace
- get a conversation with messages
- rename/pin/archive conversation

Expected initial failure:
- route/service missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversations-routes.test.ts`
Expected: FAIL because routes do not exist yet

**Step 3: Write minimal implementation**

Add endpoints:
- `GET /api/workspaces/:workspaceId/conversations`
- `POST /api/workspaces/:workspaceId/conversations`
- `GET /api/conversations/:id`
- `PATCH /api/conversations/:id`

Include access checks and activity logging for:
- create
- rename
- pin
- archive

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversations-routes.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/conversations.ts server/src/routes/conversations.ts server/src/services/index.ts server/src/routes/index.ts server/src/app.ts server/src/__tests__/conversations-routes.test.ts
git commit -m "feat: add conversation routes and service"
```

### Task 3: Add Send Message Runtime and Persisted Thread Messages

**Files:**
- Modify: `server/src/services/conversations.ts`
- Modify: `server/src/services/heartbeat.ts`
- Create: `server/src/__tests__/conversation-messages.test.ts`
- Create: `ui/src/api/conversations.ts`
- Modify: `ui/src/lib/queryKeys.ts`

**Step 1: Write the failing test**

Cover:
- send user message to a conversation
- persist agent reply
- attach run metadata when a run is created

Expected initial failure:
- send-message behavior missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-messages.test.ts`
Expected: FAIL because send-message flow does not exist yet

**Step 3: Write minimal implementation**

Add:
- `POST /api/conversations/:id/messages`
- service method to append user message
- service method to append agent/system/delegation messages
- lightweight heartbeat/run integration so messages can link to `runId`

Do not build autonomous delegation orchestration yet. Keep one primary agent per conversation.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-messages.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/conversations.ts server/src/services/heartbeat.ts server/src/__tests__/conversation-messages.test.ts ui/src/api/conversations.ts ui/src/lib/queryKeys.ts
git commit -m "feat: add direct conversation messaging"
```

### Task 4: Build Chats UI Shell and Thread Surface

**Files:**
- Create: `ui/src/pages/Chats.tsx`
- Create: `ui/src/components/chats/ConversationSidebar.tsx`
- Create: `ui/src/components/chats/ConversationThread.tsx`
- Create: `ui/src/components/chats/ConversationComposer.tsx`
- Create: `ui/src/components/chats/ConversationMetaPanel.tsx`
- Modify: `ui/src/App.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Test: `ui/src/lib/conversation-thread.test.ts`

**Step 1: Write the failing test**

Cover:
- chat list sorting by pinned/recent
- thread message grouping
- composer submit guard for empty messages

Expected initial failure:
- UI helpers missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/conversation-thread.test.ts`
Expected: FAIL because helper file does not exist yet

**Step 3: Write minimal implementation**

Add:
- `/chats`
- conversation sidebar
- thread panel
- composer
- right-side metadata panel

Use the existing workspace selection context. Keep the first UX simple:
- create chat
- open chat
- send message
- show stored messages

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/conversation-thread.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/pages/Chats.tsx ui/src/components/chats/ConversationSidebar.tsx ui/src/components/chats/ConversationThread.tsx ui/src/components/chats/ConversationComposer.tsx ui/src/components/chats/ConversationMetaPanel.tsx ui/src/App.tsx ui/src/components/Sidebar.tsx ui/src/lib/conversation-thread.test.ts
git commit -m "feat: add chats ui shell"
```

### Task 5: Add Past Chats Search, Pin, Archive, and Rename

**Files:**
- Modify: `server/src/services/conversations.ts`
- Modify: `server/src/routes/conversations.ts`
- Modify: `ui/src/pages/Chats.tsx`
- Modify: `ui/src/components/chats/ConversationSidebar.tsx`
- Create: `ui/src/lib/conversation-search.test.ts`

**Step 1: Write the failing test**

Cover:
- search by title
- search by summary
- pinned conversations sort before unpinned
- archived conversations excluded from default list

Expected initial failure:
- search/sort/archive behavior incomplete

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/conversation-search.test.ts`
Expected: FAIL because helper behavior is missing

**Step 3: Write minimal implementation**

Support:
- query param search on list route
- rename action
- pin/unpin
- archive/unarchive
- default list excludes archived unless explicitly requested

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/conversation-search.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/conversations.ts server/src/routes/conversations.ts ui/src/pages/Chats.tsx ui/src/components/chats/ConversationSidebar.tsx ui/src/lib/conversation-search.test.ts
git commit -m "feat: add past chats controls"
```

### Task 6: Add Conversation Summaries and Compact Recovery

**Files:**
- Modify: `server/src/services/conversations.ts`
- Create: `server/src/__tests__/conversation-summaries.test.ts`
- Modify: `ui/src/components/chats/ConversationMetaPanel.tsx`
- Create: `ui/src/lib/conversation-recovery.test.ts`

**Step 1: Write the failing test**

Cover:
- create summary record for a conversation
- list latest summary in thread metadata
- recover context using summary plus recent messages instead of full transcript replay

Expected initial failure:
- summary/recovery behavior missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-summaries.test.ts`
Expected: FAIL because summary generation and recovery are not implemented

**Step 3: Write minimal implementation**

Add:
- summary generation endpoint or service boundary
- persisted `conversation_summaries`
- recovery helper that selects recent messages + latest summary

Do not implement advanced semantic summarization yet. A deterministic compact summary is enough for V1.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-summaries.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/conversations.ts server/src/__tests__/conversation-summaries.test.ts ui/src/components/chats/ConversationMetaPanel.tsx ui/src/lib/conversation-recovery.test.ts
git commit -m "feat: add conversation summaries and recovery"
```

### Task 7: Add Chat-to-Task and Chat-to-Memory Links

**Files:**
- Modify: `server/src/services/conversations.ts`
- Modify: `server/src/services/issues.ts`
- Create: `server/src/services/memory.ts`
- Create: `server/src/routes/memory.ts`
- Modify: `server/src/services/index.ts`
- Modify: `server/src/routes/index.ts`
- Create: `server/src/__tests__/conversation-links.test.ts`
- Modify: `ui/src/components/chats/ConversationThread.tsx`
- Modify: `ui/src/api/conversations.ts`

**Step 1: Write the failing test**

Cover:
- create task from conversation message
- create memory item from conversation message
- persist `conversation_memory_links`

Expected initial failure:
- linkage flow missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-links.test.ts`
Expected: FAIL because task/memory linkage endpoints do not exist

**Step 3: Write minimal implementation**

Add thread actions:
- `Create task`
- `Save to memory`

Persist links so the thread can show downstream objects created from the conversation.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversation-links.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/conversations.ts server/src/services/issues.ts server/src/services/memory.ts server/src/routes/memory.ts server/src/services/index.ts server/src/routes/index.ts server/src/__tests__/conversation-links.test.ts ui/src/components/chats/ConversationThread.tsx ui/src/api/conversations.ts
git commit -m "feat: add chat to task and memory links"
```

### Task 8: Final Verification and Product Polish

**Files:**
- Modify: `ui/src/components/Sidebar.tsx`
- Modify: `ui/src/pages/Chats.tsx`
- Modify: `README.md`
- Modify: `AGENTS.md`

**Step 1: Run targeted verification**

Run:
- `corepack pnpm --filter @paperclipai/shared typecheck`
- `corepack pnpm --filter @paperclipai/server typecheck`
- `corepack pnpm --filter @paperclipai/ui typecheck`
- `corepack pnpm --filter @paperclipai/ui build`

Expected: PASS

**Step 2: Run feature tests**

Run:
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/conversations-routes.test.ts src/__tests__/conversation-messages.test.ts src/__tests__/conversation-summaries.test.ts src/__tests__/conversation-links.test.ts`
- `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/conversation-thread.test.ts src/lib/conversation-search.test.ts src/lib/conversation-recovery.test.ts`

Expected: PASS

**Step 3: Apply final copy polish**

Ensure the product uses:
- `Chats`
- `Past chats`
- `Save to memory`
- `Create task`

Avoid new corporate terminology.

**Step 4: Commit**

```bash
git add ui/src/components/Sidebar.tsx ui/src/pages/Chats.tsx README.md AGENTS.md
git commit -m "feat: ship conversation and memory foundations"
```
