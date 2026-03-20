# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Active Product Direction

Paperclip is being migrated to `V3` as a `local-first personal mission control`.

Do not reason from the old V1 company-control-plane identity unless you are touching compatibility substrate intentionally.

Read these files before implementation work:

1. `doc/plans/2026-03-14-paperclip-v3-design.md`
2. `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`
3. `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
4. `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
5. `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`
6. `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`
7. `doc/DESIGN_SYSTEM.md`
8. `doc/plans/2026-03-14-paperclip-v3-implementation.md`
9. `doc/plans/2026-03-14-paperclip-v3-tracker.md`
10. `doc/SPEC-implementation.md`

## Required Tracker Discipline

The file `doc/plans/2026-03-14-paperclip-v3-tracker.md` is mandatory.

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

- prefer V3 language: `mission control`, `project`, `task`, `brain`, `artifact`, `proposal`, `routine`, `Leader`, `specialist`
- treat `company`, `issue`, `approval`, and `dashboard` as compatibility substrate when those names still exist in the backend
- preserve durable truth in product objects rather than freeform chat only
- use the `Leader` for ambiguity and the UI for deterministic actions
- keep usage burn and latency first-class across OAuth-authenticated runtimes

## Execution Rules

- reuse the current orchestration substrate where possible
- avoid deepening company-first semantics in new user-facing work
- keep changes synchronized across db/shared/server/ui when contracts change
- update docs when user-facing behavior or implementation direction changes
