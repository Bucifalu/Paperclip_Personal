# Today Liquid Glass ReactBits Implementation Plan

Date: 2026-03-13

## Goal

Refine the shipped `Today` Copper Command Deck into the approved `Liquid Glass Copper` direction without changing the Today API contract or owner-first information architecture.

## Constraints

- keep the existing data flow intact
- remove visible voice affordances from the current design
- replace right-rail live pulsing with hover/focus wake-up behavior
- implement all visuals as repo-owned code
- use ReactBits MCP only as design source material

## Task 1: Document and codify the new state rules

Files:

- create `ui/src/lib/today-liquid-glass.ts`
- create `ui/src/lib/today-liquid-glass.test.ts`
- modify `ui/src/lib/today-motion.ts`

Cover:

- hero actions are limited to `create-task` and `open-chat`
- voice surface is disabled for this wave
- secondary rail states are `rest`, `hover`, and `focus`
- secondary rail never requests pulse treatment

## Task 2: Rebuild the glass tokens and shared surface classes

Files:

- modify `ui/src/index.css`
- modify `ui/src/components/today/TodayModuleFrame.tsx`
- modify `ui/src/components/fx/CopperAmbientField.tsx`

Cover:

- new liquid glass pane, card, and chip recipes
- cooler highlight layer balanced against copper accents
- ReactBits-inspired glass action classes
- no idle pulse on generic support surfaces

## Task 3: Rebuild the Today hero

Files:

- modify `ui/src/components/today/TodayHeroComposer.tsx`
- modify `ui/src/pages/Today.tsx`

Cover:

- remove visible voice and upload controls
- keep only the approved actions
- introduce glass chips / glass action cluster
- preserve mutations and navigation behavior

## Task 4: Rebuild the secondary rail wake behavior

Files:

- modify `ui/src/components/today/TodayContextRail.tsx`
- modify `ui/src/components/today/TodayMicroStatusStrip.tsx`
- modify `ui/src/components/today/AgentInboxCard.tsx`
- modify `ui/src/components/today/RecentChatsCard.tsx`
- modify `ui/src/components/today/DueRoutinesCard.tsx`

Cover:

- rail is calmer in idle
- rail cards light up on hover and focus
- no pulse-driven live treatment on the rail

## Task 5: Restyle the primary lane into liquid glass panes

Files:

- modify `ui/src/components/today/DailyNoteCard.tsx`
- modify `ui/src/components/today/FocusListCard.tsx`
- modify `ui/src/components/today/TodayTasksCard.tsx`
- modify `ui/src/components/today/TodayLiveTaskCard.tsx`

Cover:

- editorial note surface
- typographic focus surface
- more tactile task panes
- live tasks rise by clarity and depth, not noise

## Task 6: Align shell chrome and guide

Files:

- modify `ui/src/components/SidebarNavItem.tsx`
- modify `ui/src/components/BreadcrumbBar.tsx`
- modify `ui/src/pages/DesignGuide.tsx`

Cover:

- selected shell items look like lit glass
- design guide reflects the new liquid-glass language

## Verification

Run:

- `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-liquid-glass.test.ts src/lib/today-motion.test.ts src/lib/today-live-events.test.ts src/lib/today-module-map.test.ts`
- `corepack pnpm --filter @paperclipai/ui typecheck`
- `corepack pnpm --filter @paperclipai/ui build`
