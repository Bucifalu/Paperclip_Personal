# CLAUDE.md

Start here:

- @AGENTS.md
- @NEW_PAPERCLIP_PLAN.md
- @doc/DEVELOPING.md
- @doc/DATABASE.md

Current `Today` docs:

- @docs/plans/2026-03-13-today-routines-owner-first-design.md
- @docs/plans/2026-03-13-copper-command-deck-design.md
- @docs/plans/2026-03-13-copper-command-deck.md

## Project rules

- Prefer workspace-first naming in user-facing code and docs.
- Preserve compatibility layers when internals are still company-scoped.
- Do not introduce new corporate framing like `CEO`, `board`, or `org chart`.
- Keep contracts synchronized across `packages/db`, `packages/shared`, `server`, and `ui` when behavior changes.
- Preserve these invariants:
  - single-assignee task model
  - atomic task checkout semantics
  - budget hard-stop auto-pause
  - activity logging for mutating actions

## Current UI assignment

- Treat `Copper Command Deck` as the approved visual wave for `Today`.
- Keep `Today` owner-first, not agent-ops-first.
- Use a two-column asymmetric command canvas on desktop and a single priority-first column on mobile.
- Use only three module classes: `hero`, `card`, `micro`.
- Copper is both a calm accent and a dynamic live-state accent.
- Motion should be subtle by default and stronger only for meaningful events.

## ReactBits and Aceternity

- `Aceternity = architecture`
- `ReactBits = atmosphere`
- Prefer repo-owned local components under `ui/src/components/fx`.
- Do not let third-party components own the design system directly.
- Do not stack heavy ReactBits and Aceternity effects on the same surface.
- Avoid adding new runtime dependencies in the first UI wave unless necessary.

## Verification

Run the strongest verification the environment allows:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

For the current `Today` UI wave, at minimum run:

```sh
corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/copper-command-deck.test.ts src/lib/today-motion.test.ts src/lib/today-canvas.test.ts src/lib/today-module-map.test.ts src/lib/today-live-events.test.ts src/lib/workspace-chrome-states.test.ts src/lib/today-layout.test.ts src/lib/daily-note-markdown.test.ts src/lib/routine-instance-view.test.ts
corepack pnpm --filter @paperclipai/ui typecheck
corepack pnpm --filter @paperclipai/ui build
```

Report exact commands run and exact failures if something does not pass.
