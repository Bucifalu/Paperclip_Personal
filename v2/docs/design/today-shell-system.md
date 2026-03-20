# Today Shell System

Date: 2026-03-14

## Purpose

This document defines the reusable shell and surface system derived from the current `Today` redesign. It exists to prevent the rest of the workspace from diverging as `Inbox`, `Tasks`, `Chats`, and `Routines` are redesigned.

Use this as the implementation-facing reference for structure, layout, component classes, and cross-page behavior.

## Scope

This document covers:

- workspace shell
- top bar
- sidebar
- workspace switcher
- hero composer
- card grammar
- menus and dropdowns
- section framing
- responsive shell behavior

It does not define page-specific information architecture in detail.

## Layout Model

### Desktop

Use a shell with:

- persistent left sidebar
- substantial top bar
- main canvas that supports one primary action lane and one support rail

For `Today`, the main content should remain asymmetric rather than grid-flat.

### Tablet and narrow desktop

- sidebar may collapse
- top bar must preserve the same action hierarchy
- content should compress by reducing side padding before destroying module hierarchy

### Mobile

- one-column priority flow
- shell actions remain reachable
- dropdowns and sheets should stay inside visible bounds

## Top Bar System

### Role

The top bar is a shell control surface, not just a breadcrumb container.

### Required elements

- sidebar toggle
- inbox access
- context-aware top actions
- premium lower-edge blend or glass transition into the page

### Rules

- height should feel intentional, not thin
- action buttons should use premium pill or glass styling
- the bar should blend with the main route rather than ending in a hard seam

## Sidebar System

### Role

The sidebar is the persistent workspace rail.

### Sections

- brand/workspace identity
- primary navigation
- secondary workspace navigation
- workspace switcher

### Rules

- avoid unnecessary internal scrolling
- active tab must be more obvious than secondary actions
- workspace switching should feel integrated inside the rail
- the bottom workspace card should behave as part of the sidebar, not as a detached widget

### Collapse behavior

- collapse must be explicit
- the trigger belongs in the shell top bar
- collapsed state should preserve navigation recognizability with icons and tooltips

## Workspace Switcher

### Approved behavior

Inside the sidebar, the workspace switcher should expand within the bottom card instead of opening as a floating overlay.

### Rules

- menu inherits the same card language as its parent
- expanded state should remain inside sidebar boundaries
- transitions should feel like one container growing, not a sticker appearing on top

## Hero Composer

### Role

The hero composer is the primary action surface of `Today`.

### Structure

- leading icon rail
- main text rail
- trailing utility actions
- supporting notice row that aligns to the same text rail

### Rules

- placeholder and helper text start from the same content rail
- icon alignment is optical, not merely geometric
- idle state is calm and slightly darker
- active state increases height and material richness
- utility buttons may stay quiet in idle but must remain discoverable

### Motion

- icon motion only on meaningful activation
- processing edge motion only while sending or live
- avoid repeated decorative motion on every click

## Card Grammar

### Hero card

- strongest radius
- strongest glass treatment
- largest internal spacing

### Standard card

- used for task groups, inbox groups, recent chats, routine modules
- moderate padding and emphasis

### Micro card or row

- used for compact status rows, chips, agent presence, inline summaries

## Menus And Dropdowns

### Rules

- prefer integrated expansion when the menu conceptually belongs to a card or rail
- use floating overlays only when the surface truly needs to escape layout constraints
- menu background, border, and spacing must match the parent system
- options should feel part of the same design language as cards and pills

## Controls

### Icon buttons

- idle may be muted
- hover should increase legibility and affordance
- active should be clearly stronger than hover

### Pills

- premium fill, not raw outline-only utility buttons
- same height family per region

### Inputs

- text, helper, icon, and actions must align on shared rails
- no ad-hoc padding changes per state unless required by interaction

## Empty, Loading, Error

Every shell-derived page should implement these states consistently.

### Empty

- calm copy
- next action
- no dead blank spaces

### Loading

- skeleton or subdued shimmer
- no layout jumps

### Error

- readable message
- recovery path
- no silent failures hidden inside premium surfaces

## Responsive Rules

- compress spacing before collapsing hierarchy
- avoid clipped menus and off-screen dropdowns
- preserve the shell action model across breakpoints
- when content stacks, keep the owner-first order intact

## Integrity Rules

Shell redesign work must not break:

- workspace selection state
- navigation highlighting
- keyboard interaction in primary flows
- dismissal of dropdowns and overlays
- quick-entry data handling

## Rollout Mapping

Apply this system in order:

1. Today shell hardening
2. shared shell primitives extraction
3. Inbox shell adoption
4. Tasks shell adoption
5. Chats shell adoption
6. Routines shell adoption
