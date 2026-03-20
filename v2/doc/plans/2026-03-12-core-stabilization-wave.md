# Core Stabilization Wave

Date: 2026-03-12

## Goal

Make Paperclip predictable and intelligible in the primary `task -> agent -> run` workflow before adding new major product surfaces.

## Scope

This wave focuses on:

1. Real task pause/resume
2. New Task form usability
3. Run UX clarity
4. State coherence between task, run, and agent

This wave explicitly excludes:

- Today page
- Routines
- Memory
- Artifacts
- Integrations
- Large product redesign

## Product Decisions

### Real Task Pause

- Tasks gain a real `paused` status.
- Pausing a task stores:
  - `previousStatus`
  - `pausedAt`
  - `pausedBy`
  - `pauseReason`
- Pausing a task cancels any queued/running heartbeat execution tied to the task.
- Paused tasks must not be auto-promoted, auto-requeued, or woken by assignment/deferred execution.
- Resume restores the task to its previous status.
- Resume does not automatically launch a new run.

### New Task Form

The New Task dialog must make all visible controls functional:

- labels
- start date
- due date

If a control is visible, it must persist through create, reload, and detail views.

### Run UX

The default run view should optimize for fast understanding, not raw log inspection.

Default structure:

1. Intent
2. Current step
3. Recent tools
4. Outcome
5. Raw transcript

Raw transcript remains available for debugging.

## Implementation Order

1. Real task pause/resume
2. New Task labels/start date/due date
3. Run UX simplification
4. State coherence polish

## Acceptance Criteria

### Task Pause / Resume

- A paused task cannot launch or resume execution until resumed.
- Pausing cancels any active or queued run for that task.
- Resume restores the previous task status.
- Done/cancelled tasks cannot be resumed.

### New Task

- Labels can be selected and persist on create.
- Start date and due date can be set and persist on create.
- Due date cannot be earlier than start date.
- The detail page shows the saved values.

### Run UX

- The default run panel answers what the agent is doing within a few seconds of scanning.
- Tool activity and failures are summarized before raw transcript blocks.
- Raw stdout/stderr remains accessible.

### State Coherence

- UI clearly separates task status, run status, and agent status.
- `Pause task`, `Stop run`, and `Pause agent` are distinct actions.
