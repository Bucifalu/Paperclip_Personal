# Today + Routines Owner-First Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an owner-first `Today` page with daily notes, focus items, due work aggregation, and recurring routines so Paperclip becomes a practical daily workspace, not just an agent control plane.

**Architecture:** Introduce lightweight daily entities (`daily_notes`, `today_focus_items`, `routines`, `routine_instances`) and aggregate the rest of the page from existing tasks, chats, and gates. Keep `Today` calm and owner-first, with markdown-first notes and persisted routine instances for reliable daily state. The approved visual and shell implementation for the UI is now split into the companion `Copper Command Deck` design and implementation docs.

**Tech Stack:** TypeScript, React, Vite, Express, Drizzle ORM, PostgreSQL, Vitest, pnpm monorepo

---

## Companion Docs

Use this plan together with:

- `docs/plans/2026-03-13-today-routines-owner-first-design.md` for product shape and information architecture
- `docs/plans/2026-03-13-copper-command-deck-design.md` for visual and interaction direction
- `docs/plans/2026-03-13-copper-command-deck.md` for the current UI execution sequence

### Task 1: Add Daily Data Model and Shared Contracts

**Files:**
- Create: `packages/db/src/schema/daily_notes.ts`
- Create: `packages/db/src/schema/today_focus_items.ts`
- Create: `packages/db/src/schema/routines.ts`
- Create: `packages/db/src/schema/routine_instances.ts`
- Modify: `packages/db/src/schema/index.ts`
- Create: `packages/db/src/migrations/0032_today_routines_owner_first.sql`
- Create: `packages/shared/src/types/today.ts`
- Create: `packages/shared/src/validators/today.ts`
- Create: `packages/shared/src/types/routine.ts`
- Create: `packages/shared/src/validators/routine.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Modify: `packages/shared/src/index.ts`
- Test: `packages/db/src/schema/today-routines.test.ts`

**Step 1: Write the failing test**

Cover:
- daily note schema shape
- focus item schema shape
- routine and routine instance schema shape
- shared and db indexes export the new contracts

Expected initial failure:
- schema/types missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/db exec vitest run src/schema/today-routines.test.ts`
Expected: FAIL because schema/export files do not exist yet

**Step 3: Write minimal implementation**

Add:
- `daily_notes`
- `today_focus_items`
- `routines`
- `routine_instances`

Use workspace-first naming and include:
- one daily note per `workspaceId + date`
- focus item date anchoring
- routine instance `status`
- optional `areaId` and `taskId` links where appropriate

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/db exec vitest run src/schema/today-routines.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add packages/db/src/schema/daily_notes.ts packages/db/src/schema/today_focus_items.ts packages/db/src/schema/routines.ts packages/db/src/schema/routine_instances.ts packages/db/src/schema/index.ts packages/db/src/migrations/0032_today_routines_owner_first.sql packages/shared/src/types/today.ts packages/shared/src/validators/today.ts packages/shared/src/types/routine.ts packages/shared/src/validators/routine.ts packages/shared/src/types/index.ts packages/shared/src/validators/index.ts packages/shared/src/index.ts packages/db/src/schema/today-routines.test.ts
git commit -m "feat: add today and routines data model"
```

### Task 2: Add Today Service and API Routes

**Files:**
- Create: `server/src/services/today.ts`
- Create: `server/src/routes/today.ts`
- Create: `server/src/services/routines.ts`
- Create: `server/src/routes/routines.ts`
- Modify: `server/src/services/index.ts`
- Modify: `server/src/routes/index.ts`
- Modify: `server/src/app.ts`
- Test: `server/src/__tests__/today-routes.test.ts`
- Test: `server/src/__tests__/routines-routes.test.ts`

**Step 1: Write the failing tests**

Cover `today-routes.test.ts`:
- get `Today` payload for a workspace/date
- create or update daily note
- add/update/delete focus item

Cover `routines-routes.test.ts`:
- create routine
- list routines
- generate or fetch routine instances for a day
- mark routine instance done

Expected initial failure:
- route/service missing

**Step 2: Run tests to verify they fail**

Run:
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/today-routes.test.ts`
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/routines-routes.test.ts`

Expected: FAIL because routes do not exist yet

**Step 3: Write minimal implementation**

Add endpoints:
- `GET /api/workspaces/:workspaceId/today`
- `PUT /api/workspaces/:workspaceId/today/note`
- `POST /api/workspaces/:workspaceId/today/focus`
- `PATCH /api/today/focus/:id`
- `DELETE /api/today/focus/:id`
- `GET /api/workspaces/:workspaceId/routines`
- `POST /api/workspaces/:workspaceId/routines`
- `GET /api/workspaces/:workspaceId/routines/instances`
- `PATCH /api/routine-instances/:id`

Include access checks and activity logging for:
- note updates
- focus mutations
- routine creation and instance completion

**Step 4: Run tests to verify they pass**

Run:
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/today-routes.test.ts`
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/routines-routes.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/today.ts server/src/routes/today.ts server/src/services/routines.ts server/src/routes/routines.ts server/src/services/index.ts server/src/routes/index.ts server/src/app.ts server/src/__tests__/today-routes.test.ts server/src/__tests__/routines-routes.test.ts
git commit -m "feat: add today and routines api"
```

### Task 3: Build Today Aggregation Logic

**Files:**
- Modify: `server/src/services/today.ts`
- Create: `server/src/__tests__/today-aggregation.test.ts`

**Step 1: Write the failing test**

Cover:
- today tasks include scheduled, due, and overdue active tasks
- agent inbox only includes owner-relevant signals
- recent chats are limited and sorted by relevance/recency
- pending gates are summarized into the `Today` payload

Expected initial failure:
- aggregation logic incomplete

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/today-aggregation.test.ts`
Expected: FAIL because aggregation rules are missing

**Step 3: Write minimal implementation**

Aggregate from existing surfaces:
- tasks
- conversations
- gates/approvals compatibility layer
- relevant agent status/events

Keep section payloads intentionally small.
Do not return raw transcripts or full task backlogs.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/today-aggregation.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/today.ts server/src/__tests__/today-aggregation.test.ts
git commit -m "feat: add today aggregation logic"
```

### Task 4: Build Today UI Shell

**Files:**
- Create: `ui/src/pages/Today.tsx`
- Create: `ui/src/components/today/DailyNoteCard.tsx`
- Create: `ui/src/components/today/FocusListCard.tsx`
- Create: `ui/src/components/today/TodayTasksCard.tsx`
- Create: `ui/src/components/today/AgentInboxCard.tsx`
- Create: `ui/src/components/today/RecentChatsCard.tsx`
- Create: `ui/src/components/today/DueRoutinesCard.tsx`
- Create: `ui/src/api/today.ts`
- Create: `ui/src/api/routines.ts`
- Modify: `ui/src/App.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Modify: `ui/src/lib/queryKeys.ts`
- Test: `ui/src/lib/today-layout.test.ts`

**Step 1: Write the failing test**

Cover:
- section order: daily note, focus, today tasks, agent inbox, recent chats, due routines
- empty-state mapping for missing data
- focus item client-side ordering helper

Expected initial failure:
- UI helpers missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-layout.test.ts`
Expected: FAIL because helper file does not exist yet

**Step 3: Write minimal implementation**

Add:
- `/today`
- page layout in the approved order
- basic cards wired to live API data
- simple quick actions for `Create task` and `Open chat`

Keep the first UX calm and readable.
Do not add dense analytics, boards, or raw execution logs.
For the current visual target, defer detailed shell and motion work to `docs/plans/2026-03-13-copper-command-deck.md`.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-layout.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/pages/Today.tsx ui/src/components/today/DailyNoteCard.tsx ui/src/components/today/FocusListCard.tsx ui/src/components/today/TodayTasksCard.tsx ui/src/components/today/AgentInboxCard.tsx ui/src/components/today/RecentChatsCard.tsx ui/src/components/today/DueRoutinesCard.tsx ui/src/api/today.ts ui/src/api/routines.ts ui/src/App.tsx ui/src/components/Sidebar.tsx ui/src/lib/queryKeys.ts ui/src/lib/today-layout.test.ts
git commit -m "feat: add today page ui shell"
```

### Task 5: Add Markdown-First Daily Note Editing

**Files:**
- Create: `ui/src/components/today/DailyNoteEditor.tsx`
- Create: `ui/src/lib/daily-note-markdown.ts`
- Create: `ui/src/lib/daily-note-markdown.test.ts`
- Modify: `ui/src/components/today/DailyNoteCard.tsx`

**Step 1: Write the failing test**

Cover:
- empty note gets structure hints
- markdown sections parse/render safely
- toolbar/shortcut helper guards for headings, bullets, and checklists

Expected initial failure:
- markdown helpers missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/daily-note-markdown.test.ts`
Expected: FAIL because helper file does not exist yet

**Step 3: Write minimal implementation**

Build:
- markdown-first editor
- lightweight structure hints:
  - `Top priorities`
  - `Notes`
  - `Wins`
  - `Tomorrow`
- elegant preview/edit toggle

Do not build a Notion-style block editor.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/daily-note-markdown.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/today/DailyNoteEditor.tsx ui/src/lib/daily-note-markdown.ts ui/src/lib/daily-note-markdown.test.ts ui/src/components/today/DailyNoteCard.tsx
git commit -m "feat: add markdown-first daily note editing"
```

### Task 6: Add Routine UX and Today Default Landing Polish

**Files:**
- Create: `ui/src/pages/Routines.tsx`
- Modify: `ui/src/components/today/DueRoutinesCard.tsx`
- Modify: `ui/src/pages/Today.tsx`
- Modify: `ui/src/App.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Test: `ui/src/lib/routine-instance-view.test.ts`

**Step 1: Write the failing test**

Cover:
- routine instances group and sort correctly for a date
- done/skipped/task-created states map to correct UI
- `Today` can become the default workspace landing route

Expected initial failure:
- routine UI helpers missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/routine-instance-view.test.ts`
Expected: FAIL because helper behavior is missing

**Step 3: Write minimal implementation**

Add:
- routine management page
- due routines card actions
- optional default redirect from workspace root to `/today`

Keep the routine UI practical:
- create routine
- edit routine
- mark instance done
- open linked task when present

Do not duplicate the `Copper Command Deck` visual work here.
Use this task only for product behavior and routing if the UI wave is being executed from the newer companion plan.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/routine-instance-view.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/pages/Routines.tsx ui/src/components/today/DueRoutinesCard.tsx ui/src/pages/Today.tsx ui/src/App.tsx ui/src/components/Sidebar.tsx ui/src/lib/routine-instance-view.test.ts
git commit -m "feat: add routine management and today landing polish"
```

### Task 7: Verify End-to-End Behavior and Update Contributor Context

**Files:**
- Modify: `AGENTS.md`
- Modify: `NEW_PAPERCLIP_PLAN.md`
- Test: `server/src/__tests__/today-routes.test.ts`
- Test: `server/src/__tests__/routines-routes.test.ts`
- Test: `server/src/__tests__/today-aggregation.test.ts`
- Test: `ui/src/lib/today-layout.test.ts`
- Test: `ui/src/lib/daily-note-markdown.test.ts`
- Test: `ui/src/lib/routine-instance-view.test.ts`

**Step 1: Run targeted verification**

Run:
- `corepack pnpm --filter @paperclipai/db exec vitest run src/schema/today-routines.test.ts`
- `corepack pnpm --filter @paperclipai/server exec vitest run src/__tests__/today-routes.test.ts src/__tests__/routines-routes.test.ts src/__tests__/today-aggregation.test.ts`
- `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-layout.test.ts src/lib/daily-note-markdown.test.ts src/lib/routine-instance-view.test.ts`

Expected: PASS

**Step 2: Run typecheck**

Run:
- `corepack pnpm --filter @paperclipai/shared typecheck`
- `corepack pnpm --filter @paperclipai/server typecheck`
- `corepack pnpm --filter @paperclipai/ui typecheck`

Expected: PASS

**Step 3: Run build**

Run:
- `corepack pnpm --filter @paperclipai/ui build`

Expected: PASS

**Step 4: Update contributor context**

Update docs only if needed to reflect:
- `/today` as canonical owner-first landing surface
- `Today + Routines` as the active completed wave in the migration

**Step 5: Commit**

```bash
git add AGENTS.md NEW_PAPERCLIP_PLAN.md
git commit -m "docs: record today and routines wave"
```
