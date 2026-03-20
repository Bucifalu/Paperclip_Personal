# Paperclip Component Index

Complete inventory of reusable or strategically important UI components. Update this file when adding new reusable UI pieces or approved planned components.

---

## Table of Contents

1. [shadcn/ui Primitives](#shadcnui-primitives)
2. [Custom Components](#custom-components)
3. [Layout Components](#layout-components)
4. [Today Components](#today-components)
5. [FX Components](#fx-components)
6. [Dialog and Form Components](#dialog-and-form-components)
7. [Property Panel Components](#property-panel-components)
8. [Agent Configuration](#agent-configuration)
9. [Utilities and Hooks](#utilities-and-hooks)

---

## shadcn/ui Primitives

Location: `ui/src/components/ui/`

These are base components. Extend through composition instead of modifying them directly.

| Component | File | Notes |
|-----------|------|-------|
| Button | `button.tsx` | Primary interactive primitive. Uses CVA. |
| Card | `card.tsx` | Standard content container. |
| Input | `input.tsx` | Standard text input. |
| Badge | `badge.tsx` | Generic label or tag. |
| Label | `label.tsx` | Form labels. |
| Select | `select.tsx` | Radix-based select. |
| Separator | `separator.tsx` | Divider line. |
| Checkbox | `checkbox.tsx` | Boolean input. |
| Textarea | `textarea.tsx` | Multi-line input. |
| Avatar | `avatar.tsx` | Avatar primitives and groups. |
| Breadcrumb | `breadcrumb.tsx` | Breadcrumb navigation primitives. |
| Command | `command.tsx` | Command palette and search surfaces. |
| Dialog | `dialog.tsx` | Modal overlay. |
| DropdownMenu | `dropdown-menu.tsx` | Menus and action lists. |
| Popover | `popover.tsx` | Floating content panel. |
| Tabs | `tabs.tsx` | Tabbed navigation. |
| Tooltip | `tooltip.tsx` | Hover tooltip. |
| ScrollArea | `scroll-area.tsx` | Scrollable region. |
| Collapsible | `collapsible.tsx` | Expand/collapse sections. |
| Skeleton | `skeleton.tsx` | Loading placeholder. |
| Sheet | `sheet.tsx` | Side panel overlay. |

---

## Custom Components

Location: `ui/src/components/`

| Component | File | Role |
|-----------|------|------|
| StatusBadge | `StatusBadge.tsx` | Semantic status pill. |
| StatusIcon | `StatusIcon.tsx` | Interactive or static issue status icon. |
| PriorityIcon | `PriorityIcon.tsx` | Interactive or static priority indicator. |
| EntityRow | `EntityRow.tsx` | Standard list row for issues, agents, or similar entities. |
| MetricCard | `MetricCard.tsx` | Dashboard metric card. |
| EmptyState | `EmptyState.tsx` | Empty list/page placeholder. |
| FilterBar | `FilterBar.tsx` | Filter chip list. |
| Identity | `Identity.tsx` | Avatar + name identity block. |
| InlineEditor | `InlineEditor.tsx` | Click-to-edit text surface. |
| PageSkeleton | `PageSkeleton.tsx` | Full-page loading skeleton. |
| CommentThread | `CommentThread.tsx` | Comment list and composer. |
| GoalTree | `GoalTree.tsx` | Goal hierarchy tree. |

---

## Layout Components

| Component | File | Role |
|-----------|------|------|
| Layout | `ui/src/components/Layout.tsx` | Main app shell. |
| Sidebar | `ui/src/components/Sidebar.tsx` | Primary workspace navigation. |
| SidebarSection | `ui/src/components/SidebarSection.tsx` | Grouped sidebar section. |
| SidebarNavItem | `ui/src/components/SidebarNavItem.tsx` | Individual nav item. |
| CompanyRail | `ui/src/components/CompanyRail.tsx` | Workspace rail. Compatibility-named internally. |
| BreadcrumbBar | `ui/src/components/BreadcrumbBar.tsx` | Top breadcrumb strip. |
| PropertiesPanel | `ui/src/components/PropertiesPanel.tsx` | Right-side detail panel. |
| CommandPalette | `ui/src/components/CommandPalette.tsx` | Global command/search surface. |
| MobileBottomNav | `ui/src/components/MobileBottomNav.tsx` | Mobile navigation footer. |

Notes:

- shell chrome should align with the current `Copper Command Deck` language when touched
- do not globally redesign every page when making Today-centric changes

---

## Today Components

Location: `ui/src/components/today/`

These are the owner-facing components for the `Today + Routines` wave.

### Existing components

| Component | File | Role |
|-----------|------|------|
| DailyNoteCard | `ui/src/components/today/DailyNoteCard.tsx` | Daily markdown note surface. |
| DailyNoteEditor | `ui/src/components/today/DailyNoteEditor.tsx` | Structured-light markdown editor. |
| FocusListCard | `ui/src/components/today/FocusListCard.tsx` | Owner focus list for the day. |
| TodayTasksCard | `ui/src/components/today/TodayTasksCard.tsx` | Due, scheduled, and overdue task summary. |
| AgentInboxCard | `ui/src/components/today/AgentInboxCard.tsx` | Owner-relevant agent asks and blocked work. |
| RecentChatsCard | `ui/src/components/today/RecentChatsCard.tsx` | Shortcut surface into active chats. |
| DueRoutinesCard | `ui/src/components/today/DueRoutinesCard.tsx` | Due routine instances. |

### Approved planned components

| Component | Planned File | Role |
|-----------|--------------|------|
| TodayShell | `ui/src/components/today/TodayShell.tsx` | Two-column owner-facing command canvas. |
| TodayModuleFrame | `ui/src/components/today/TodayModuleFrame.tsx` | Shared module wrapper for `hero`, `card`, `micro`. |
| TodayHeroComposer | `ui/src/components/today/TodayHeroComposer.tsx` | Primary task-initiation hero surface. |
| TodayContextRail | `ui/src/components/today/TodayContextRail.tsx` | Support rail for routines, agent presence, memory, and context. |
| TodayLiveTaskCard | `ui/src/components/today/TodayLiveTaskCard.tsx` | Live-running work card with restrained active-state treatment. |
| TodayVoiceBar | `ui/src/components/today/TodayVoiceBar.tsx` | Listening, thinking, and uploading state surface. |
| TodayMicroStatusStrip | `ui/src/components/today/TodayMicroStatusStrip.tsx` | Compact support status strip. |

Rules:

- Today surfaces should follow the owner-first content hierarchy
- module class must be one of `hero`, `card`, `micro`
- avoid equal-weight dashboard grids on the final owner-facing page

---

## FX Components

Location: `ui/src/components/fx/`

These should be repo-owned local effects adapted from approved visual references rather than direct third-party ownership of the product language.

### Approved planned components

| Component | Planned File | Role |
|-----------|--------------|------|
| CopperAmbientField | `ui/src/components/fx/CopperAmbientField.tsx` | Soft ambient graphite/copper field for hero surfaces. |
| CopperMovingBorder | `ui/src/components/fx/CopperMovingBorder.tsx` | Restrained structural border emphasis. |
| CopperWaveBar | `ui/src/components/fx/CopperWaveBar.tsx` | Voice/listening motion treatment. |

Implementation rules:

- `Aceternity = architecture`
- `ReactBits = atmosphere`
- prefer local wrappers or local implementations
- do not stack multiple heavy effects on the same surface
- idle states should stay calm

---

## Dialog and Form Components

| Component | File | Role |
|-----------|------|------|
| NewIssueDialog | `ui/src/components/NewIssueDialog.tsx` | Task creation dialog. |
| NewProjectDialog | `ui/src/components/NewProjectDialog.tsx` | Project creation dialog. |
| NewAgentDialog | `ui/src/components/NewAgentDialog.tsx` | Agent creation dialog. |
| OnboardingWizard | `ui/src/components/OnboardingWizard.tsx` | New workspace onboarding flow. |

---

## Property Panel Components

| Component | File | Entity |
|-----------|------|--------|
| IssueProperties | `ui/src/components/IssueProperties.tsx` | Issues or tasks |
| AgentProperties | `ui/src/components/AgentProperties.tsx` | Agents |
| ProjectProperties | `ui/src/components/ProjectProperties.tsx` | Projects |
| GoalProperties | `ui/src/components/GoalProperties.tsx` | Goals |

---

## Agent Configuration

| Component | File | Role |
|-----------|------|------|
| agent-config-primitives | `ui/src/components/agent-config-primitives.tsx` | Reusable config form primitives. |
| AgentConfigForm | `ui/src/components/AgentConfigForm.tsx` | Full agent create/edit form. |

---

## Utilities and Hooks

| Utility or Hook | File | Role |
|-----------------|------|------|
| `cn()` | `ui/src/lib/utils.ts` | Class merging helper. |
| `queryKeys` | `ui/src/lib/queryKeys.ts` | React Query key factories. |
| `today-layout` | `ui/src/lib/today-layout.ts` | Today section order and empty states. |
| `daily-note-markdown` | `ui/src/lib/daily-note-markdown.ts` | Daily note structure helpers. |
| `routine-instance-view` | `ui/src/lib/routine-instance-view.ts` | Routine display helpers. |
| `useKeyboardShortcuts` | `ui/src/hooks/useKeyboardShortcuts.ts` | Global keyboard shortcut handling. |

Planned `Copper Command Deck` utilities:

| Utility | Planned File | Role |
|---------|--------------|------|
| `copper-command-deck` | `ui/src/lib/copper-command-deck.ts` | Shared layout and accent-state definitions. |
| `today-motion` | `ui/src/lib/today-motion.ts` | Motion profiles and reduced-motion-safe mapping. |
| `today-canvas` | `ui/src/lib/today-canvas.ts` | Today layout slotting rules. |
| `today-module-map` | `ui/src/lib/today-module-map.ts` | Mapping of Today sections to module classes. |
| `workspace-chrome-states` | `ui/src/lib/workspace-chrome-states.ts` | Shell accent-state logic. |
