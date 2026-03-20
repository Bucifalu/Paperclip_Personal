# Paperclip V3 Design System

This file is the minimum UI contract for V3.0 implementation work.

The goal is not visual perfection. The goal is consistency across AI-generated UI work.

## Product Tone

Paperclip should feel:

- calm
- sharp
- operational
- local-first
- high-signal

It should not feel:

- playful
- consumer-social
- dashboard-noisy
- purple SaaS generic

## Primary Surfaces

V3.0 primary navigation is:

- `Home`
- `Projects`
- `Chat`

Everything else should stay secondary, embedded, or hidden behind settings unless a golden path requires more.

## Layout

Use one stable shell:

- left sidebar for primary nav
- main content area
- optional right-side contextual panel for details, memory, or recent artifacts

Do not create unrelated layouts per page.

## Core Components

Prefer a small repeated set of components:

- `AppShell`
- `Sidebar`
- `SectionPanel`
- `ThreadView`
- `ProjectCard`
- `TaskRow`
- `ArtifactCard`
- `MemoryChip`

If a new screen can be built from these, do not invent a new visual language for it.

## Typography

Use a restrained type hierarchy:

- one strong page title style
- one section heading style
- one body text style
- one compact metadata style

Avoid oversized hero typography or marketing-page aesthetics.

## Color Direction

Use neutral operational tones with one accent color.

Guidelines:

- neutral backgrounds
- clear borders and grouping
- restrained accent for active state and important actions
- red only for destructive/error states
- amber for blocked/review-needed states

Avoid bright purple-first styling or multiple competing accents.

## Interaction Rules

- show status clearly
- minimize visual noise
- prefer progressive disclosure over crowded pages
- keep inline actions close to the relevant object
- avoid modal-heavy flows unless necessary

## Home Screen Rules

Home should contain a few focused panels only:

- `Today`
- `Active Projects`
- `Recent Artifacts`
- `Relevant Memory`

Do not turn Home into a telemetry dashboard.

## Projects Rules

Projects should show:

- project objective
- inline tasks
- artifacts
- related memory
- contextual chat entry point

Do not split simple related information into many tabs unless it becomes necessary.

## Chat Rules

Chat should support:

- `Leader` thread
- specialist thread
- promotion actions into durable objects

Important messages should feel linked to work, not isolated in a generic messenger UI.
