# Inbox And Tasks Premium Mail-Client Design

Date: 2026-03-14
Status: Approved for implementation

## Purpose

This document replaces the earlier overloaded dashboard direction for `Inbox` and `Tasks`.

The approved direction is:

- `Tasks` becomes a calm, table-first task database
- `Inbox` becomes a project-first mail client with conditional preview

This design follows [Paperclip Brand Design Guidelines](d:/Projects/Paperclip/docs/design/brand-design-guidelines.md).

## Tasks

### Product goal

`Tasks` should feel like a premium work table, not a dashboard.

The owner should be able to:

- search tasks
- filter tasks
- sort tasks
- group tasks when needed
- complete tasks inline

The page should not compete with the list itself.

### Layout

- content rail aligned to the top bar
- no hero card
- no explanatory paragraphs
- no summary cards
- one quiet control bar
- one dominant table surface

### Control bar

Order:

- `Search`
- quick filters: `All`, `Active`, `Done`, `Blocked`
- `Sort`
- `Group`
- `View`
- `New task` remains global in the top bar, not local to the page

Rules:

- controls share one height
- only one warm accent at a time
- non-primary controls are neutral glass, not filled buttons
- icons stay secondary to labels

### Table

The task table is the primary surface.

Columns:

- checkbox
- title
- status
- priority
- assignee
- due

Rules:

- rows are compact and editorial
- separators are very light
- hover is subtle
- selected state is calm and precise
- status and priority should not become colorful noise

### Copy and tone

- remove long intro copy
- remove dashboard language
- keep labels short and direct

## Inbox

### Product goal

`Inbox` should become an owner-first triage surface for agent activity.

It should not read like a dashboard of cards or a page of sections by event type.

The owner should be able to:

- switch between `General` and project inboxes
- scan mixed activity chronologically
- open a focused preview when an item matters
- act without losing context

### Core model

The approved model is `project-first mail client`.

Structure:

- left rail: inbox sources
- center: mixed chronological feed
- right: preview pane only when an item is selected

### Left rail

The left rail should feel closer to `Apple Mail` than to a docs sidebar.

Content:

- `General`
- project inboxes
- discreet counts

Rules:

- compact list, not cards
- selected inbox clearly highlighted
- no long helper copy
- no extra dashboard modules

### Feed

The center feed is the main work surface.

Rules:

- items are mixed chronologically
- approvals, failed runs, alerts, join requests, and general activity share one row grammar
- each row uses a short title, small context line, timestamp, and restrained type signal
- no sectioning by event type inside the main feed

### Preview pane

The preview pane is conditional.

Rules:

- hidden when nothing is selected
- appears on item selection
- calm inspector feel, not modal feel
- enough width for readable detail
- actions stay few and clear

### Visual hierarchy

- left rail is quiet
- center feed dominates
- right preview is secondary and only appears on demand
- copper is reserved for active state and meaningful actions

## Shared Rules

- remove dashboard clutter from both pages
- align all content to the shell rail
- use one primary surface per page
- keep motion minimal and purposeful
- preserve data integrity and predictable workspace selection

## Explicit Rejections

The following are not approved:

- large hero cards on `Tasks`
- top-heavy summary metrics on `Tasks`
- `Inbox` broken into many large sections by event type
- multiple equal-weight cards competing for attention
- long explanatory copy above the real working surface

## Implementation Notes

The earlier `Tasks & Inbox Redesign Spec` under `docs/superpowers/specs/2026-03-14-tasks-inbox-redesign.md` should be treated as superseded where it conflicts with this document.
