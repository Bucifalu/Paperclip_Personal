# Workspace Shell Rollout Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn the current Today redesign into a coherent, reusable workspace shell system and roll it out safely across connected owner-facing pages.

**Architecture:** First harden `Today + shell` until layout, motion, states, and data interactions are stable. Then extract reusable shell primitives and apply them to `Inbox`, `Tasks`, `Chats`, and `Routines` in that order. Verification must cover both UI behavior and state/data integrity.

**Tech Stack:** React, TypeScript, Vite, Tailwind utilities, custom CSS tokens, Vitest

---

## References

- `docs/design/brand-design-guidelines.md`
- `docs/design/today-shell-system.md`
- `docs/plans/2026-03-13-today-routines-owner-first-design.md`
- `docs/plans/2026-03-13-copper-command-deck-design.md`

## Task 1: Harden Today Shell

**Files:**
- Modify: `ui/src/components/today/TodayStitchWorkspace.tsx`
- Modify: `ui/src/components/BreadcrumbBar.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Modify: `ui/src/components/SidebarWorkspaceSwitcher.tsx`
- Modify: `ui/src/index.css`
- Test: existing `ui/src/lib/today-quick-entry.test.ts`

**Steps:**

1. Review current `Today` shell for remaining issues in alignment, spacing, hover, active, loading, and dropdown behavior.
2. Write or extend focused tests for any quick-entry or state-machine behavior before changing logic.
3. Run the targeted tests and confirm they fail for the intended missing behavior.
4. Implement the smallest logic fixes needed for composer, sidebar collapse behavior, workspace switcher behavior, and top bar shell actions.
5. Run targeted tests again and confirm they pass.
6. Run `corepack pnpm --filter @paperclipai/ui typecheck`.
7. Run `corepack pnpm --filter @paperclipai/ui build`.

## Task 2: Extract Reusable Shell Primitives

**Files:**
- Modify: `ui/src/components/*` shell-related primitives as needed
- Modify: `ui/src/index.css`
- Create or modify: shared shell helper components only if duplication is real

**Steps:**

1. Identify repeated shell patterns already emerging in `Today`.
2. Extract only the primitives with clear reuse value.
3. Keep naming aligned with workspace-first language.
4. Avoid speculative abstraction for page-specific layouts.
5. Run `corepack pnpm --filter @paperclipai/ui typecheck`.
6. Run `corepack pnpm --filter @paperclipai/ui build`.

## Task 3: Redesign Inbox

**Files:**
- Modify: `ui/src/pages/*Inbox*`
- Modify: supporting components under `ui/src/components/`
- Modify: shared shell primitives only if needed

**Steps:**

1. Inspect the current inbox page and list its owner-facing jobs.
2. Add or update tests for logic behavior that may be affected by UI restructure.
3. Apply the shell system without changing the inbox data contract.
4. Verify empty, loading, and error states.
5. Run targeted tests, `typecheck`, and `build`.

## Task 4: Redesign Tasks

**Files:**
- Modify: `ui/src/pages/*Task*`
- Modify: task list and task detail components under `ui/src/components/`

**Steps:**

1. Preserve canonical task workflows and active state logic.
2. Apply the shell/card grammar and improved hierarchy.
3. Keep data mutation behavior and activity visibility intact.
4. Verify filters, selection, and task state transitions still work.
5. Run targeted tests, `typecheck`, and `build`.

## Task 5: Redesign Chats

**Files:**
- Modify: `ui/src/pages/*Chat*`
- Modify: chat-related components under `ui/src/components/`

**Steps:**

1. Preserve message flow, selection, and recent conversation behavior.
2. Apply the shared shell and micro-surface grammar.
3. Keep composer and attachment flows behaviorally correct.
4. Verify loading, empty, and reconnect states.
5. Run targeted tests, `typecheck`, and `build`.

## Task 6: Redesign Routines

**Files:**
- Modify: `ui/src/pages/*Routine*`
- Modify: routine-related components under `ui/src/components/`

**Steps:**

1. Keep routine instance semantics intact.
2. Apply the same shell system and card grammar.
3. Ensure due, done, skipped, and linked-task states remain distinct.
4. Verify empty states and creation/edit flows.
5. Run targeted tests, `typecheck`, and `build`.

## Task 7: Cross-Page QA And Integrity Pass

**Files:**
- Review shell-related pages and components
- Update docs if rollout rules changed

**Steps:**

1. Review all redesigned pages for visual consistency.
2. Verify selected workspace propagation across the redesigned shell.
3. Verify active navigation, dropdown dismissal, and primary keyboard flows.
4. Verify no redesigned surface hides API failures or corrupts user input.
5. Run:
   - `corepack pnpm --filter @paperclipai/ui typecheck`
   - `corepack pnpm --filter @paperclipai/ui build`
   - strongest test command supported by the current UI package

## Delivery Notes

- Prefer additive refactors over broad rewrites.
- Do not invent page-specific visual languages once the shell system is set.
- Treat premium feel and behavioral trust as one requirement, not two separate ones.
