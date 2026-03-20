# Inbox And Tasks Premium Mail-Client Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the overloaded `Inbox` and `Tasks` layouts with an approved premium mail-client/table-first design that matches the Paperclip brand guidelines.

**Architecture:** `Tasks` stays as a single, top-bar-aligned task database with a quiet control row and one dominant table surface. `Inbox` is rebuilt as a project-first mail client composed of a left source rail, a mixed chronological feed, and a conditional preview pane that only appears when an item is selected.

**Tech Stack:** React, TypeScript, Vite, TanStack Query, existing shadcn/ui primitives, Paperclip workspace shell components, Vitest.

---

### Task 1: Freeze The New Design As The Source Of Truth

**Files:**
- Modify: `docs/superpowers/specs/2026-03-14-tasks-inbox-redesign.md`
- Reference: `docs/design/brand-design-guidelines.md`
- Reference: `docs/plans/2026-03-14-inbox-tasks-premium-mail-client-design.md`

**Step 1: Update the earlier spec**

- Add a short note at the top that the earlier dashboard-heavy direction is superseded by `docs/plans/2026-03-14-inbox-tasks-premium-mail-client-design.md`.

**Step 2: Verify the note is clear**

Run: `Get-Content docs/superpowers/specs/2026-03-14-tasks-inbox-redesign.md`
Expected: a visible superseded note near the top.

### Task 2: Simplify Tasks Into One Calm Surface

**Files:**
- Modify: `ui/src/pages/Tasks.tsx`
- Modify: `ui/src/components/TasksTopBar.tsx`
- Modify: `ui/src/components/TasksTable.tsx`
- Reference: `ui/src/components/BreadcrumbBar.tsx`

**Step 1: Remove remaining dashboard language**

- Delete any title blocks, summary chips, explanatory copy, or extra wrappers that are not part of the control row or table.

**Step 2: Normalize the control row**

- Keep only search, quick filters, sort, group, and view.
- Ensure all controls share one height and rail alignment with the top bar.

**Step 3: Make the table visually primary**

- Keep one dominant table surface.
- Reduce heavy borders and extra nested panel treatments.
- Preserve inline complete, row navigation, sorting, grouping, and board fallback.

**Step 4: Run focused verification**

Run: `corepack pnpm --filter @paperclipai/ui typecheck`
Expected: PASS

### Task 3: Extract Inbox Into Mail-Client Primitives

**Files:**
- Create: `ui/src/components/inbox/InboxSidebar.tsx`
- Create: `ui/src/components/inbox/InboxFeed.tsx`
- Create: `ui/src/components/inbox/InboxFeedItem.tsx`
- Create: `ui/src/components/inbox/InboxPreviewPane.tsx`
- Modify: `ui/src/pages/Inbox.tsx`

**Step 1: Split the page**

- Move current page-specific rendering into dedicated inbox components.
- Keep data fetching and mutation ownership in `Inbox.tsx`.

**Step 2: Build the left rail**

- Render `General` plus project inboxes in a compact list with clear active state.

**Step 3: Build the mixed feed**

- Render one chronological list for the selected inbox.
- Use one row grammar across signal types.

**Step 4: Build the conditional preview**

- Show nothing on the right until an item is selected.
- Show preview content and actions when selected.

### Task 4: Unify Inbox Data Into A Mixed Feed Model

**Files:**
- Modify: `ui/src/pages/Inbox.tsx`
- Test: `ui/src/pages/__tests__/Inbox.test.tsx` or closest existing inbox test file

**Step 1: Formalize the item model**

- Normalize approvals, failed runs, alerts, join requests, and general activity into one client-side feed item shape.

**Step 2: Formalize inbox selection**

- Support `General` plus per-project inbox views.
- Route items without clear project/task association into `General`.

**Step 3: Add or update tests**

- Cover project bucketing.
- Cover `General` fallback.
- Cover stable ordering by timestamp.

**Step 4: Run focused tests**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run`
Expected: inbox-related tests pass.

### Task 5: Apply Premium Interaction Rules

**Files:**
- Modify: `ui/src/components/inbox/InboxSidebar.tsx`
- Modify: `ui/src/components/inbox/InboxFeedItem.tsx`
- Modify: `ui/src/components/inbox/InboxPreviewPane.tsx`
- Modify: `ui/src/index.css`

**Step 1: Tone down visual noise**

- Remove heavy card stacks, loud color fills, and duplicated text treatment.

**Step 2: Add restrained states**

- Active, hover, selected, and unread states should be visible but calm.

**Step 3: Keep preview behavior coherent**

- Preview should appear only on selection and should not feel like a modal.

### Task 6: Final Verification

**Files:**
- Modify: any touched UI files from previous tasks if fixes are needed

**Step 1: Run typecheck**

Run: `corepack pnpm --filter @paperclipai/ui typecheck`
Expected: PASS

**Step 2: Run build**

Run: `corepack pnpm --filter @paperclipai/ui build`
Expected: PASS

**Step 3: Run tests**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run`
Expected: relevant UI tests pass, with any pre-existing unrelated failures called out explicitly.

**Step 4: Manual QA**

Check:
- Tasks rail aligns to the top bar
- Tasks reads as one calm database surface
- Inbox left rail, feed, and preview follow the approved hierarchy
- Inbox preview appears only on item selection
- General/project bucketing stays correct
- Empty, loading, and error states remain clear
