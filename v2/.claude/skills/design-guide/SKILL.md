---
name: design-guide
description: Use when creating or restyling Paperclip UI surfaces, especially Today, workspace shell, or reusable frontend components that must follow the Copper Command Deck design system and the /design-guide showcase conventions.
---

# Paperclip Design Guide

Paperclip is moving from a company control plane toward a personal workspace OS for AI agents. The current owner-facing visual language is `Copper Command Deck`: dark graphite glass, smoked copper accents, calm-by-default motion, and a modular command-canvas layout.

Use this skill when working on reusable UI, shell chrome, or the owner-facing `Today` surfaces.

Companion context:

- `CLAUDE.md`
- `docs/plans/2026-03-13-today-routines-owner-first-design.md`
- `docs/plans/2026-03-13-copper-command-deck-design.md`
- `docs/plans/2026-03-13-copper-command-deck.md`

---

## 1. Design Principles

- **Owner-first.** The primary question is "What can I do now?" not "What happened everywhere?"
- **Calm by default.** The UI must remain highly legible when idle.
- **Alive on meaningful events.** Stronger motion belongs to listening, running, uploading, completion, and similar live moments.
- **Keyboard-first.** Do not regress the power-user flow.
- **Component-driven.** Build reusable primitives and compositions instead of page-specific styling islands.
- **Compatibility-aware.** Use workspace-first product language even where internals still use company-scoped primitives.

---

## 2. Tech Stack

- `React 19` + `TypeScript` + `Vite`
- `Tailwind CSS v4` with CSS variables and OKLCH tokens
- `shadcn/ui` primitives
- `Radix UI`
- `Lucide React`
- `class-variance-authority`
- `clsx + tailwind-merge` via `cn()`

---

## 3. Visual System

### Core palette

Use semantic tokens from `ui/src/index.css`, not raw colors.

For owner-facing `Today` and shell work, bias toward:

- graphite backgrounds and panel layers
- smoked copper accent
- brighter copper for live states
- champagne highlights for polished edges

### Copper rules

- copper is both a brand accent and a live-state accent
- do not flood surfaces with warm fills
- dynamic borders belong to focus and live states, not every card
- stronger warm motion belongs to voice and running surfaces, not dense utility panels

### Surface grammar

Use only three module classes on `Today` work:

- `hero`
- `card`
- `micro`

Interpretation:

- `hero` = largest, most expressive, strongest glass treatment
- `card` = standard module, balanced padding, state-driven accents
- `micro` = compact strips, chips, and support rows

Do not invent a fourth container style when one of these three should be enough.

---

## 4. Motion Rules

- idle states should be nearly static
- hover and focus can use micro lift and edge tint
- event moments can become more expressive briefly
- only meaningful live states should feel cinematic
- always respect `prefers-reduced-motion`

Recommended mental model:

- `Aceternity = architecture`
- `ReactBits = atmosphere`

Implementation rule:

- prefer repo-owned local components under `ui/src/components/fx`
- do not let third-party libraries define the product language directly
- do not stack multiple heavy effects on the same surface

---

## 5. Typography and Status Systems

Keep using the established app typography scale and semantic status system:

- page title
- section title
- muted metadata
- mono identifiers
- existing `StatusBadge`, `StatusIcon`, and `PriorityIcon`

On owner-facing `Copper Command Deck` surfaces, live-state emphasis may shift warmer than the legacy cyan-heavy system, but semantic clarity still wins over style.

---

## 6. Layout Patterns

### App shell

The shell remains:

- workspace rail
- sidebar
- main content
- optional properties panel

When touching shell chrome, align it with the `Copper Command Deck` language rather than redesigning every page.

### Today command canvas

Desktop:

- primary action lane
- secondary support rail

Mobile:

- single priority-first column

The content hierarchy still comes from the owner-first planning docs.

---

## 7. Component Rules

Create a reusable component when:

- the same visual pattern appears in 2+ places
- the pattern has interactive behavior
- the pattern encodes domain logic
- the pattern captures a repeated `Copper Command Deck` surface treatment or motion state

Do not create a reusable component for:

- one-off page layouts
- simple class combinations
- thin wrappers with no semantic value

Always update both:

1. `ui/src/pages/DesignGuide.tsx`
2. `references/component-index.md`

when adding a new reusable UI component or composition pattern.

---

## 8. High-Value Current Components

Use the existing Today components as the owner-facing product baseline:

- `DailyNoteCard`
- `DailyNoteEditor`
- `FocusListCard`
- `TodayTasksCard`
- `AgentInboxCard`
- `RecentChatsCard`
- `DueRoutinesCard`

Planned `Copper Command Deck` components should also be treated as first-class targets:

- `TodayShell`
- `TodayModuleFrame`
- `TodayHeroComposer`
- `TodayContextRail`
- `TodayLiveTaskCard`
- `TodayVoiceBar`
- `TodayMicroStatusStrip`
- `CopperAmbientField`
- `CopperMovingBorder`
- `CopperWaveBar`

See `references/component-index.md` for the inventory.

---

## 9. Common Mistakes

- using raw colors instead of semantic tokens
- creating ad-hoc typography instead of the existing scale
- treating Today like a generic analytics dashboard
- letting third-party UI libraries own the product look directly
- making every active surface animated
- adding reusable components without updating the design guide and component index
- forgetting reduced-motion behavior

---

## 10. Quick Checklist

Before finishing UI work, verify:

- product language is workspace-first
- module class is one of `hero`, `card`, `micro`
- Today surfaces remain owner-first
- copper is controlled and not overused
- motion is stronger only on meaningful live states
- `DesignGuide.tsx` and `references/component-index.md` are updated when needed
