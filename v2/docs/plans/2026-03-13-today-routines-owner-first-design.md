# Today + Routines Owner-First Design

Date: 2026-03-13

## Goal

Add an owner-first daily operating surface to Paperclip so the product becomes something you open every day for planning, focus, execution, and agent follow-up, not just a control plane you visit to inspect tasks and chats.

This document defines the product and information architecture for `Today + Routines`.
The approved visual and interaction language for this same wave now lives in:

- `docs/plans/2026-03-13-copper-command-deck-design.md`
- `docs/plans/2026-03-13-copper-command-deck.md`

## Product Shape

This wave introduces a first-class `Today` page and a minimal `Routines` system.

Core rules:

- `Today` is owner-first, not agent-ops-first.
- The page starts with your daily note, then your focus, then the work and agent signals that matter today.
- `Today` aggregates important information from tasks, chats, and gates instead of duplicating those products.
- `Routines` represent recurring work and generate persisted routine instances for the current day.
- The daily note is markdown-first with elegant styling, not a full Notion-style block editor.

Visual execution note:

- the owner-first content model remains the same
- the page should now be rendered through the `Copper Command Deck` visual system
- use the command-canvas layout and module grammar from the companion design doc instead of a simple equal-weight card grid

## Scope

Included:

- `Today` page
- `daily_notes`
- `today_focus_items`
- `routines`
- `routine_instances`
- task aggregation for due/scheduled work today
- owner-facing agent inbox aggregation
- recent important chats on `Today`
- markdown-first daily note editor with lightweight structure hints

Excluded:

- full calendar and time blocking
- multi-page notes/wiki system
- complex habit tracking
- analytics-heavy dashboards
- WhatsApp or other external channels
- deep memory extraction from daily notes in this wave

## Recommended Information Hierarchy

The `Today` page should render in this order:

1. `Daily note`
2. `Focus`
3. `Today tasks`
4. `Agent inbox`
5. `Recent chats`
6. `Due routines`

This keeps the page personal and calm while still surfacing operational signals from the agent system.

Layout note:

- this hierarchy defines content priority, not a fixed flat grid
- the approved visual layout is now a two-column asymmetric command canvas with a left action lane and right support rail

## Recommended Data Model

### `daily_notes`

One owner note per workspace per calendar day.

Suggested fields:

- `id`
- `workspaceId`
- `date`
- `contentMarkdown`
- `createdAt`
- `updatedAt`

Notes:

- enforce one row per `workspaceId + date`
- markdown is the source of truth

### `today_focus_items`

Anchored priorities for the day.

Suggested fields:

- `id`
- `workspaceId`
- `date`
- `text`
- `position`
- `completed`
- `createdAt`
- `updatedAt`

Notes:

- cap the UI to 1-3 visible focus items
- the data model may allow more, but the UX should discourage it

### `routines`

Recurring templates.

Suggested fields:

- `id`
- `workspaceId`
- `areaId`
- `name`
- `description`
- `scheduleType` (`daily`, `weekly`, `custom`)
- `scheduleJson`
- `defaultTaskTitle`
- `defaultTaskBody`
- `autoCreateTask`
- `enabled`
- `createdAt`
- `updatedAt`

### `routine_instances`

Persisted occurrences for traceability and completion state.

Suggested fields:

- `id`
- `routineId`
- `workspaceId`
- `date`
- `status` (`due`, `done`, `skipped`, `task_created`)
- `taskId`
- `createdAt`
- `updatedAt`

Persisting instances is preferable to dynamic-only calculation because it preserves what was due and what was completed on a given day.

## Aggregation Model

`Today` should aggregate existing system data instead of recreating it.

### Today tasks

Show:

- tasks scheduled for today
- tasks due today
- overdue tasks still active

Do not show:

- all backlog tasks
- raw execution logs

### Agent inbox

Show only items that require owner attention today:

- pending gates
- task failures worth attention
- blocked tasks needing clarification
- direct agent asks or replies from chats

Do not treat every agent event as inbox-worthy.

### Recent chats

Show:

- pinned chats active today
- chats with recent owner/agent exchange
- chats linked to today’s tasks when useful

Keep this as a shortcut surface, not a full chat client replacement.

## Daily Note UX

The daily note should be `structured-light`.

Recommended hints:

- `Top priorities`
- `Notes`
- `Wins`
- `Tomorrow`

These should be optional anchors, not mandatory fields.

The editor should:

- store markdown
- look elegant while editing
- support headings, bullets, checklists, quotes, code, separators
- avoid block-editor complexity

This should feel closer to an Obsidian-style markdown surface with polish than to a full Notion editor.

## Today UX Model

### Page behavior

- `Today` should be fast to scan in under a minute
- each section should have a clear empty state
- each section should expose only the most useful subset
- deeper work should link out to dedicated pages (`Tasks`, `Chats`, `Gates`)

### Quick actions

Recommended quick actions:

- `Create task`
- `Open chat`
- `Add focus item`
- `Mark routine done`

### Default landing

Once stable, `Today` should become the default owner landing page.

## Risks

### Risk 1: `Today` becomes a noisy dashboard

Mitigation:

- keep the page owner-first
- limit each section to the most important items
- never default to raw logs or huge lists

### Risk 2: Daily notes become either too rigid or too messy

Mitigation:

- store markdown
- provide optional structure hints rather than mandatory fields

### Risk 3: Routines feel disconnected from tasks

Mitigation:

- persist routine instances
- allow routine instance to link to a created task
- show due routines directly on `Today`

## Acceptance Criteria

- There is a usable `Today` page for the active workspace.
- The page starts with `Daily note`, then `Focus`, then work and agent signals.
- A daily note is stored per day and per workspace.
- Focus items can be added, ordered, and completed.
- Today tasks show due/scheduled/overdue work relevant to the current day.
- Agent inbox only shows owner-relevant items.
- Routines can be defined and produce due instances for a day.
- Routine instances can be marked done or linked to a task.
- The daily note editor is markdown-first and pleasant to use.
- The final UI implementation follows the approved `Copper Command Deck` visual direction rather than a generic dashboard treatment.
