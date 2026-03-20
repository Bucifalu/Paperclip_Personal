# Tasks & Inbox Redesign Spec

> Superseded where it conflicts with [docs/plans/2026-03-14-inbox-tasks-premium-mail-client-design.md](d:/Projects/Paperclip/docs/plans/2026-03-14-inbox-tasks-premium-mail-client-design.md). The approved direction is now `Tasks` as a calm table-first database and `Inbox` as a project-first mail client with conditional preview.

**Date:** 2026-03-14
**Status:** Approved for implementation

---

## Context

The Tasks and Inbox pages were redesigned as part of the Copper Command Deck wave but the result doesn't match the intended quality. Tasks needs to feel like a clean database (filter, sort, group, check off), and Inbox needs to be organized like Antigravity's Agent Manager — project-aware, signal-typed, and color-coded.

---

## 1. Tasks Page Redesign

### Goal
A clean, full-width database table where the owner can see, filter, sort, group, and check off tasks at a glance.

### Layout: Full-width table with inline filter bar

```
┌─────────────────────────────────────────────────────────┐
│  [All] [Active] [Done] [Blocked]  ···  [🔍 Search]  [Sort↓] [Assignee] [⊞] │
├──────────────────────────────────────────────────────────┤
│  □  │ Title                    │ Status      │ Pri │ Assignee │ Due    │
├──────────────────────────────────────────────────────────┤
│  In Progress ────────────────────────────────────────── │
│  □  │ Redesign inbox layout    │ In Progress │ ●   │ Alpha    │ Mar 15 │
│  □  │ Filtru pe status         │ In Progress │ ◐   │ Beta     │ Mar 16 │
├──────────────────────────────────────────────────────────┤
│  Todo ─────────────────────────────────────────────────  │
│  □  │ Conectare agent nou      │ Todo        │ ○   │ Alpha    │ Mar 18 │
│  ✓  │ Setup copper tokens      │ Done        │ ◐   │ Beta     │ Mar 13 │
└─────────────────────────────────────────────────────────┘
```

### Top Bar (no New Task button — already in BreadcrumbBar)
- **Quick filter chips:** `All` · `Active` · `Done` · `Blocked` (mutually exclusive)
- **Search:** debounced 300ms, synced to URL query param `?q=`
- **Sort dropdown:** Priority, Status, Title, Created, Updated (asc/desc)
- **Assignee filter:** multi-select agent picker
- **Group by:** Status (default) · Priority · Assignee · None
- **View toggle:** Table | Kanban (Kanban reuses existing `KanbanBoard.tsx`)

### Table Columns
| Column | Width | Notes |
|--------|-------|-------|
| Checkbox | 28px | Click to complete task inline (optimistic update) |
| Title | flex-1 | Clickable → `/tasks/:id` |
| Status | 90px | Use existing `StatusBadge` component |
| Priority | 80px | `PriorityIcon` component (dot indicator) |
| Assignee | 100px | Agent avatar via existing `Identity` component |
| Due | 80px | Date string, red if overdue |

### Grouping
- Default: group by Status
- Group headers show label + count badge, collapsible
- Collapsed state persisted in localStorage per workspace

### States
- **Loading:** `PageSkeleton` component while React Query is fetching
- **Error:** standard inline error message with retry button
- **Empty (no tasks):** existing `EmptyState` component, copy: "No tasks yet"
- **Empty (filtered):** `EmptyState` with copy: "No tasks match your filters" + clear filters button

### Component Structure
- `ui/src/pages/Tasks.tsx` — fetches data, passes to `TasksTable`
- `ui/src/components/TasksTable.tsx` — new component; extracts and adapts filtering/sorting/grouping logic already present in `IssuesList.tsx`. Does NOT duplicate — refactors the shared logic into a composable util if needed.
- `ui/src/components/TasksTopBar.tsx` — filter chips, search, sort, group, view toggle

### Collapsed Group Persistence
localStorage key format: `tasks:collapsed-groups:<workspaceId>` — value is a JSON array of collapsed group keys (e.g. `["done", "cancelled"]`). No existing pattern in IssuesList; this is new.

---

## 2. Inbox Page Redesign

### Goal
Owner-first triage surface for all agent signals — organized by project, color-coded by signal type, with quick actions inline and slide-over detail.

### Signal Types (mapped to existing data sources)
| Type | Source | Color |
|------|--------|-------|
| Alert | `dashboardApi.summary()` → derive from `dashboard.agents.error` + `dashboard.costs.monthUtilizationPercent` (same as current Inbox.tsx) | `#e05b5b` red |
| Approval | `approvalsApi` (pending) | `#C57A4A` copper |
| Failed Run | `heartbeatsApi` (failed runs) | `#e05b5b` red |
| Join Request | `accessApi.listJoinRequests(companyId, 'pending_approval')` — use companyId resolved from workspace context (compatibility layer, same pattern as current Inbox.tsx) | `#C57A4A` copper |

> Note: "Opinion" and "Info" signal types are deferred — no backing API exists today.

### Project Association
Approvals and Failed Runs are associated with a project via their linked task's `projectId`. Items with no project link appear under the **General** sidebar section. This association is derived client-side from already-fetched task data — no new API endpoint needed.

### Layout: Sidebar + Feed

```
┌──────────────┬───────────────────────────────────────────┐
│  General     │  [Recent] [Unread] [All]  [Type▼] [Proj▼] │
│  ● All inbox │  ─────────────────────────────────────── │
│  ● Approvals │  ● ALERT   Alpha · 2m                    │
│  ○ Alerts    │  Run failed — budget exceeded on #47     │
│  ○ Failed    │  Agent stopped after hitting $2.40 limit │
│  ○ Joins     │  [View run] [Retry] [Dismiss]            │
│              │  ─────────────────────────────────────── │
│  Projects    │  ● APPROVAL  Beta · 15m                  │
│  ● Paperclip │  Permisiune pentru trimitere email       │
│  ○ HiddenGems│  [Approve] [Reject]                      │
│  ○ Codex     │  ─────────────────────────────────────── │
└──────────────┴───────────────────────────────────────────┘
```

### Top Bar
- **Tabs:** `Recent` (last 7 days) · `Unread` · `All`
- **Filter by type:** Alert · Approval · Failed Run · Join Request (multi-select chips)
- **Filter by project:** dropdown of workspace projects

### Sidebar
- **General section:**
  - `All inbox` — total unread count (red badge if any alerts/failures)
  - `Approvals` — pending count
  - `Alerts` — alert count
  - `Failed Runs` — count
  - `Join Requests` — count
- **Projects section:** one row per project that has at least one signal, with unread dot
- Active item highlighted with copper accent left border

### Feed Items
Each item shows:
- Type badge (color-coded, see table above)
- Agent name + relative timestamp
- Title (bold)
- Body preview (1–2 lines, muted)
- Inline action buttons (type-dependent, see below)

**Action buttons per type:**
- Alert: `View task` + `Dismiss`
- Failed Run: `View run` + `Retry` (reuses existing retry mutation from current `Inbox.tsx`) + `Dismiss`
- Approval / Join Request: `Approve` + `Reject`

### Detail Slide-Over (`InboxSlideOver`)
- Built on shadcn `Sheet` component (`ui/src/components/ui/sheet.tsx`)
- Opens on feed item click, slides in from right, ~480px wide
- **Loading state:** skeleton while fetching detail data
- **Error state:** inline error with "Try again" button
- Full message/context, complete action set, timestamps
- "Open full page →" button navigates to task/run detail page
- Closes on Escape or overlay click
- Does not block the feed behind it (overlay is translucent)

### States
- **Loading (feed):** `PageSkeleton` while React Query fetches
- **Error:** inline error with retry
- **Empty (Unread tab, no unread):** `EmptyState`, copy: "You're all caught up"
- **Empty (project filter, no signals):** `EmptyState`, copy: "No signals for this project"
- **Empty (type filter):** `EmptyState`, copy: "No items of this type"

### Feed Sort Order
Default: newest first by signal timestamp. No sort control in the top bar — sort is fixed. Tab switching (Recent/All) changes the time window, not the order.

### Unread State
The `Unread` tab tracks items seen since a localStorage timestamp per workspace: `inbox:last-seen:<workspaceId>`. Items with a timestamp newer than the stored value are "unread." On tab visit, the stored timestamp is updated. No new API field required.

### Component Structure
- `ui/src/pages/Inbox.tsx` — full rewrite (currently 1887 lines); data fetching + state orchestration
- `ui/src/components/inbox/InboxSidebar.tsx` — sidebar with section counts
- `ui/src/components/inbox/InboxFeed.tsx` — filtered/sorted feed list
- `ui/src/components/inbox/InboxFeedItem.tsx` — single signal item (type badge, preview, actions); accepts `onRetry?: (runId: string, agentId: string) => void` and `onApprove?: (approvalId: string) => void` / `onReject?: (approvalId: string) => void` callbacks threaded from the page-level mutations
- `ui/src/components/inbox/InboxSlideOver.tsx` — detail panel (built on shadcn Sheet)

Existing `ApprovalCard` logic (standalone component) is absorbed into `InboxFeedItem`.
`FailedRunCard` is an inline function inside the current `Inbox.tsx` (not a separate file) — its retry mutation logic is lifted into `Inbox.tsx`'s page-level mutation and passed down as a callback prop.

---

## 3. Shared Constraints

- No `New task` button on either page — global BreadcrumbBar button handles creation
- Both pages use `WorkspaceShell` as outer container
- Both pages follow Copper Command Deck token system (`--copper-*` CSS variables)
- Both pages use existing React Query patterns (loading/error/success)
- Existing `StatusBadge`, `PriorityIcon`, `Identity`, `EmptyState`, `PageSkeleton` components reused throughout

---

## 4. Verification

```sh
corepack pnpm --filter @paperclipai/ui typecheck
corepack pnpm --filter @paperclipai/ui build
corepack pnpm --filter @paperclipai/ui exec vitest run
```

Manual checks:
- Tasks: filter chips filter correctly, grouping collapses, checkbox marks done optimistically, row click navigates, sort and group-by work, empty states appear correctly
- Inbox: sidebar counts match feed, tabs switch views, type filter chips work, project filter works, signal type badges show correct colors, slide-over opens/closes, Approve/Reject/Retry mutations fire, empty states appear for all cases
