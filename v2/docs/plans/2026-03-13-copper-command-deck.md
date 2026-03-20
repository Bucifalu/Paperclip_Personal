# Today Copper Command Deck Implementation Plan

## Status Note

This plan reflects the first shipped copper command-deck pass.

The approved redesign follow-up after UI review is now tracked in:

- `docs/plans/2026-03-13-today-liquid-glass-reactbits-design.md`
- `docs/plans/2026-03-13-today-liquid-glass-reactbits.md`

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild the owner-facing `Today` experience into the approved `Copper Command Deck` design language, using a disciplined two-column command canvas, smoked-copper accents, and selective ambient motion without changing the existing Today API contract.

**Architecture:** Keep the current `Today` data flow and server payload intact, but insert a new UI foundation under it: local visual tokens, reusable shell primitives, and motion surfaces adapted into repo-owned components. Treat Aceternity UI and ReactBits as source material for local components under `ui/src/components/fx`, with Aceternity-inspired pieces owning structural emphasis and ReactBits-inspired pieces owning ambient motion and alive states.

**Tech Stack:** TypeScript, React 19, Vite, Tailwind CSS v4, existing shadcn UI primitives, Vitest, pnpm monorepo

---

### Task 1: Establish Copper Command Deck Tokens and Testable State Maps

**Files:**
- Create: `ui/src/lib/copper-command-deck.ts`
- Create: `ui/src/lib/copper-command-deck.test.ts`
- Modify: `ui/src/index.css`
- Modify: `ui/src/pages/DesignGuide.tsx`

**Step 1: Write the failing test**

Cover:
- exported desktop layout split is asymmetric (`68 / 32`)
- mobile layout collapses to one priority column
- only three module classes exist: `hero`, `card`, `micro`
- accent states distinguish `idle`, `hover`, `focus`, and `live`

Expected initial failure:
- helper file missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/copper-command-deck.test.ts`
Expected: FAIL because the helper file and exports do not exist yet

**Step 3: Write minimal implementation**

Add a single source of truth for:
- layout ratios
- module kinds
- copper accent states
- shared naming for the `Today` visual language

Extend `ui/src/index.css` with:
- graphite and copper CSS variables
- shared shadow/highlight variables
- glass border tokens
- reduced-motion-safe animation utility classes

Update `ui/src/pages/DesignGuide.tsx` so the new tokens and module classes are visible in the in-app design reference.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/copper-command-deck.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/lib/copper-command-deck.ts ui/src/lib/copper-command-deck.test.ts ui/src/index.css ui/src/pages/DesignGuide.tsx
git commit -m "feat: add copper command deck design tokens"
```

### Task 2: Add Repo-Owned Motion Primitives Inspired by ReactBits and Aceternity

**Files:**
- Create: `ui/src/components/fx/CopperAmbientField.tsx`
- Create: `ui/src/components/fx/CopperMovingBorder.tsx`
- Create: `ui/src/components/fx/CopperWaveBar.tsx`
- Create: `ui/src/lib/today-motion.ts`
- Create: `ui/src/lib/today-motion.test.ts`
- Modify: `ui/src/index.css`

**Step 1: Write the failing test**

Cover:
- `prefers-reduced-motion` maps all animated states to a static fallback
- event states (`listening`, `thinking`, `uploading`, `running`, `complete`) resolve to allowed motion profiles
- idle surfaces never receive the peak cinematic treatment

Expected initial failure:
- motion helper file missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-motion.test.ts`
Expected: FAIL because the motion helper file does not exist yet

**Step 3: Write minimal implementation**

Create local, repo-owned motion primitives:
- `CopperAmbientField` for soft hero background drift
- `CopperMovingBorder` for subtle structural emphasis
- `CopperWaveBar` for voice/listening states

Do not add a new runtime dependency in the first wave.
Implement the first version with React + CSS variables + keyframes so the design can ship without external lock-in.

These components should normalize:
- radius
- border behavior
- copper intensity
- reduced-motion behavior

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-motion.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/fx/CopperAmbientField.tsx ui/src/components/fx/CopperMovingBorder.tsx ui/src/components/fx/CopperWaveBar.tsx ui/src/lib/today-motion.ts ui/src/lib/today-motion.test.ts ui/src/index.css
git commit -m "feat: add today motion primitives"
```

### Task 3: Build the New Today Shell, Hero Composer, and Context Rail

**Files:**
- Create: `ui/src/components/today/TodayShell.tsx`
- Create: `ui/src/components/today/TodayModuleFrame.tsx`
- Create: `ui/src/components/today/TodayHeroComposer.tsx`
- Create: `ui/src/components/today/TodayContextRail.tsx`
- Create: `ui/src/lib/today-canvas.ts`
- Create: `ui/src/lib/today-canvas.test.ts`
- Modify: `ui/src/pages/Today.tsx`

**Step 1: Write the failing test**

Cover:
- desktop module placement uses the approved two-column asymmetric layout
- mobile module order matches the approved priority-first stacking
- `Today` exposes one hero surface and a distinct support rail

Expected initial failure:
- layout helper file missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-canvas.test.ts`
Expected: FAIL because the layout helper file does not exist yet

**Step 3: Write minimal implementation**

Create the reusable `Today` shell:
- a left action lane
- a right support rail
- a hero composer anchored at the top of the left lane

Move the existing `Today` page into the new shell without changing its API queries or mutation behavior.
The first version of `TodayHeroComposer` should support:
- `Start a task`
- `Create task`
- `Open chat`
- optional voice/upload affordance placeholders wired for later styling

Use `TodayModuleFrame` so every module shares the same radius, padding, border recipe, and surface classification.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-canvas.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/today/TodayShell.tsx ui/src/components/today/TodayModuleFrame.tsx ui/src/components/today/TodayHeroComposer.tsx ui/src/components/today/TodayContextRail.tsx ui/src/lib/today-canvas.ts ui/src/lib/today-canvas.test.ts ui/src/pages/Today.tsx
git commit -m "feat: add copper command deck today shell"
```

### Task 4: Restyle Today Modules Into Hero Panels, Standard Cards, and Micro Strips

**Files:**
- Modify: `ui/src/components/today/DailyNoteCard.tsx`
- Modify: `ui/src/components/today/FocusListCard.tsx`
- Modify: `ui/src/components/today/TodayTasksCard.tsx`
- Modify: `ui/src/components/today/AgentInboxCard.tsx`
- Modify: `ui/src/components/today/RecentChatsCard.tsx`
- Modify: `ui/src/components/today/DueRoutinesCard.tsx`
- Create: `ui/src/components/today/TodayLiveTaskCard.tsx`
- Create: `ui/src/components/today/TodayMicroStatusStrip.tsx`
- Create: `ui/src/lib/today-module-map.ts`
- Create: `ui/src/lib/today-module-map.test.ts`

**Step 1: Write the failing test**

Cover:
- each Today section maps to exactly one module class
- `Daily note` and hero composer never downgrade to `micro`
- `Agent presence` and context summaries stay in `micro`
- `Running now` resolves to a standard card with optional live-state treatment

Expected initial failure:
- module map helper file missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-module-map.test.ts`
Expected: FAIL because the helper file does not exist yet

**Step 3: Write minimal implementation**

Refactor the six existing Today cards so they inherit the new module grammar:
- `DailyNoteCard` should read as a high-value hero-support panel
- `FocusListCard` should remain calm and highly legible
- `TodayTasksCard` should promote running work using `TodayLiveTaskCard`
- `AgentInboxCard`, `RecentChatsCard`, and `DueRoutinesCard` should become tighter, more scanable support modules

Introduce `TodayMicroStatusStrip` for compact secondary signals in the right rail.
Do not add more than three visual container styles.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-module-map.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/today/DailyNoteCard.tsx ui/src/components/today/FocusListCard.tsx ui/src/components/today/TodayTasksCard.tsx ui/src/components/today/AgentInboxCard.tsx ui/src/components/today/RecentChatsCard.tsx ui/src/components/today/DueRoutinesCard.tsx ui/src/components/today/TodayLiveTaskCard.tsx ui/src/components/today/TodayMicroStatusStrip.tsx ui/src/lib/today-module-map.ts ui/src/lib/today-module-map.test.ts
git commit -m "feat: restyle today modules for copper command deck"
```

### Task 5: Add Voice, Live-State, and Event-Moment Treatments Without Breaking Calm Baseline

**Files:**
- Create: `ui/src/components/today/TodayVoiceBar.tsx`
- Modify: `ui/src/components/today/TodayHeroComposer.tsx`
- Modify: `ui/src/components/today/TodayLiveTaskCard.tsx`
- Modify: `ui/src/components/today/TodayContextRail.tsx`
- Modify: `ui/src/lib/today-motion.ts`
- Create: `ui/src/lib/today-live-events.test.ts`

**Step 1: Write the failing test**

Cover:
- live states remain `subtle` by default
- `listening`, `uploading`, and `completion` are the only states allowed to reach `peak`
- non-live modules cannot request cinematic motion

Expected initial failure:
- event-profile helper file missing or incomplete

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-live-events.test.ts`
Expected: FAIL because event-state helpers do not exist yet

**Step 3: Write minimal implementation**

Add:
- `TodayVoiceBar` for listening/thinking/uploading states
- event-based live edge treatments for `TodayLiveTaskCard`
- very light pulse or shimmer for compact active-agent states in the context rail

Keep the global rule:
- baseline discreet
- event moments cinematic

No module other than the hero surface or explicitly live cards should receive strong motion.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/today-live-events.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/today/TodayVoiceBar.tsx ui/src/components/today/TodayHeroComposer.tsx ui/src/components/today/TodayLiveTaskCard.tsx ui/src/components/today/TodayContextRail.tsx ui/src/lib/today-motion.ts ui/src/lib/today-live-events.test.ts
git commit -m "feat: add today live states and voice surfaces"
```

### Task 6: Apply Copper Command Deck Accents to Shell Chrome

**Files:**
- Modify: `ui/src/components/SidebarNavItem.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Modify: `ui/src/components/CompanyRail.tsx`
- Modify: `ui/src/components/BreadcrumbBar.tsx`
- Modify: `ui/src/components/Layout.tsx`
- Create: `ui/src/lib/workspace-chrome-states.ts`
- Create: `ui/src/lib/workspace-chrome-states.test.ts`

**Step 1: Write the failing test**

Cover:
- selected nav state resolves to copper-accent treatment rather than flat fill
- live indicators remain available without dominating labels
- workspace rail selection and hover states share the same accent logic as the Today shell

Expected initial failure:
- shell-state helper file missing

**Step 2: Run test to verify it fails**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/workspace-chrome-states.test.ts`
Expected: FAIL because the helper file does not exist yet

**Step 3: Write minimal implementation**

Update the app shell so it supports the new Today page rather than fighting it:
- replace flat selected fills with copper edge/inner-rim treatment
- keep the workspace rail premium but restrained
- ensure breadcrumb and chrome surfaces use the same graphite glass tokens

Do not redesign every page.
This task is only about making the shell compatible with `Copper Command Deck`.

**Step 4: Run test to verify it passes**

Run: `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/workspace-chrome-states.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/components/SidebarNavItem.tsx ui/src/components/Sidebar.tsx ui/src/components/CompanyRail.tsx ui/src/components/BreadcrumbBar.tsx ui/src/components/Layout.tsx ui/src/lib/workspace-chrome-states.ts ui/src/lib/workspace-chrome-states.test.ts
git commit -m "feat: align workspace shell with copper command deck"
```

### Task 7: Verify the UI Wave End-to-End and Record What Shipped

**Files:**
- Modify: `ui/src/pages/DesignGuide.tsx`
- Modify: `docs/plans/2026-03-13-copper-command-deck-design.md`
- Test: `ui/src/lib/copper-command-deck.test.ts`
- Test: `ui/src/lib/today-motion.test.ts`
- Test: `ui/src/lib/today-canvas.test.ts`
- Test: `ui/src/lib/today-module-map.test.ts`
- Test: `ui/src/lib/today-live-events.test.ts`
- Test: `ui/src/lib/workspace-chrome-states.test.ts`
- Test: `ui/src/lib/today-layout.test.ts`
- Test: `ui/src/lib/daily-note-markdown.test.ts`
- Test: `ui/src/lib/routine-instance-view.test.ts`

**Step 1: Run targeted test suite**

Run:
- `corepack pnpm --filter @paperclipai/ui exec vitest run src/lib/copper-command-deck.test.ts src/lib/today-motion.test.ts src/lib/today-canvas.test.ts src/lib/today-module-map.test.ts src/lib/today-live-events.test.ts src/lib/workspace-chrome-states.test.ts src/lib/today-layout.test.ts src/lib/daily-note-markdown.test.ts src/lib/routine-instance-view.test.ts`

Expected: PASS

**Step 2: Run UI typecheck**

Run: `corepack pnpm --filter @paperclipai/ui typecheck`
Expected: PASS

**Step 3: Run UI build**

Run: `corepack pnpm --filter @paperclipai/ui build`
Expected: PASS

**Step 4: Update design references**

Record any implementation adjustments in:
- `ui/src/pages/DesignGuide.tsx`
- `docs/plans/2026-03-13-copper-command-deck-design.md`

Only document real deltas from the approved design.

**Step 5: Commit**

```bash
git add ui/src/pages/DesignGuide.tsx docs/plans/2026-03-13-copper-command-deck-design.md
git commit -m "feat: ship today copper command deck ui wave"
```
