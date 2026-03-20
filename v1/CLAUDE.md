# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Active Product Direction

Paperclip is being reframed as a `workspace-scoped personal mission control` under `V3.2`.

**V3.2 supersedes all earlier V3.1 direction where they conflict.**

Do not reason from the old V1 company-control-plane identity unless you are touching compatibility substrate intentionally.

Read these files before implementation work:

1. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-design.md`
2. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-implementation-plan.md`
3. `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md`
4. `doc/DESIGN_SYSTEM.md`
5. `doc/SPEC-implementation.md`
6. `report/2026-03-14-paperclip-repo-analysis.md`

## Required Tracker Discipline

The file `doc/plans/v3.2/2026-03-15-paperclip-v3.2-tracker.md` is mandatory.

Before you start a task:

- read the tracker
- choose the correct task
- if no matching task exists, add one before implementation work starts
- set its `Status` to `in_progress`
- set `Owner` to `claude-code` if you are the one doing it
- reference the active tracker task in progress updates and final hand-off notes

When you finish a task:

- set `Status` to `done` only after verification is complete, or explicitly note what could not be run
- update `Files`
- update `Verification`
- update `Evidence`
- update `Updated`

When blocked:

- set `Status` to `blocked`
- explain the blocker in `Evidence`
- update `Updated`

Do not silently finish work without updating the tracker.

## Product Reasoning Rules

- prefer V3.2 language: `workspace`, `conversation`, `project`, `task`, `artifact`, `memory`, `agent`, `proposal`, `routine`, `inbox`, `Leader`
- treat `company`, `issue`, `approval`, and `dashboard` as compatibility substrate when those names still exist in the backend
- `Leader` is a role assigned to a user-created agent — not a system primitive, not always present
- `Conversations` and `Projects` are both first-class work modes — do not collapse one into the other
- preserve durable truth in product objects rather than freeform chat only
- keep usage burn and latency first-class across OAuth-authenticated runtimes

## Execution Rules

- reuse the current orchestration substrate where possible — adaptation before replacement
- avoid deepening company-first semantics in new user-facing work
- keep changes synchronized across db/shared/server/ui when contracts change
- do not assume a `Leader` exists — guard orchestration-only features behind a leader capability check
- delegation is capability-first: use existing agents before proposing new specialists
- update docs when user-facing behavior or implementation direction changes
