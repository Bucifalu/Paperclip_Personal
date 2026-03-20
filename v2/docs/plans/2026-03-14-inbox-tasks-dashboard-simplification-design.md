# Inbox And Tasks Dashboard Simplification Design

Date: 2026-03-14

## Goal

Bring `Inbox` and `Tasks` back into alignment with the approved Paperclip brand system by reducing visual noise, restoring clear hierarchy, and keeping each page adapted to its actual job.

## Problem

The previous rollout pushed both pages too far toward equal-weight dashboard cards:

- too many top-level surfaces competing for attention
- metrics promoted above the actual work surface
- too much shell emphasis inside content regions
- not enough distinction between primary content and supporting context

This violates the brand pillars of:

- calm
- premium
- owner-first
- coherent

## Approved Direction

Both pages remain dashboards, but each one must be adapted to its role.

### Inbox

Role: `activity overview`

Structure:

- compact header, not a large hero
- one compact summary strip
- one dominant activity surface
- one compact side card on desktop

Rules:

- summary signals are small pills or compact counters, not large metric cards
- the real feed of activity must dominate the page
- approvals, alerts, failures, join requests, and touched tasks read as one workflow, not five unrelated modules

### Tasks

Role: `task list with search, filter, sort, group, and board/list control`

Structure:

- compact header
- one premium control bar
- one dominant task list surface
- optional minimal context, but no heavy secondary rail

Rules:

- the list is the product
- controls are visually clear but subordinate to the list
- summary is minimal and should never overpower the working surface

## Shared Rules

- one primary surface per page
- supporting surfaces must be quieter than the main surface
- top-level copy stays short and calm
- no repeated card stacking when a single framed surface is enough
- copper emphasis is reserved for active, selected, or meaningful states

## Implementation Notes

### Inbox

- replace the current large hero and metric grid with a compact intro and compact summary strip
- move the bulk of sections into a dominant main activity surface
- reduce the right rail to one compact context card

### Tasks

- remove the large metrics grid and heavy secondary rail
- keep a compact header and a single dominant list frame
- tone down shell framing inside `IssuesList` so the list reads as one calm surface

## Verification Focus

- `Inbox` should read as one page with clear activity hierarchy
- `Tasks` should read as one list-first control surface
- both pages should feel closer to `Today` in material quality, but calmer in density
- no logic or data contract changes
