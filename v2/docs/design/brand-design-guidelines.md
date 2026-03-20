# Paperclip Brand Design Guidelines

Date: 2026-03-14

## Purpose

This document is the canonical visual and interaction reference for the owner-facing Paperclip workspace OS.

Use it when designing or implementing:

- workspace shell
- Today
- Inbox
- Tasks
- Chats
- Routines
- shared surfaces, menus, forms, and status patterns

If a page-specific mock or experiment conflicts with this file, follow this file unless a newer approved design doc explicitly replaces it.

## Brand Pillars

Paperclip should feel:

1. Calm
   The interface should read clearly at a glance and avoid visual panic.

2. Premium
   Surfaces should feel deliberate, layered, and materially rich rather than flat or generic.

3. Owner-first
   The product should center what the owner needs to do now, not raw system telemetry.

4. Alive only when meaningful
   Motion and accent intensity should increase for focus, progress, upload, decision, completion, or escalation, then settle back down.

5. Coherent
   The same interaction should look and behave the same way across pages.

## Visual Direction

The approved direction is:

`dark graphite workspace OS with smoked-copper intelligence and restrained liquid-glass highlights`

The UI should feel closer to a high-end personal command deck than to a startup dashboard or a consumer productivity app.

Avoid:

- flat monochrome cards
- oversaturated glow
- random gradients
- sharp utilitarian buttons without material depth
- loud motion on idle states

## Color System

### Core palette

- `Graphite background`: near-black, warm, slightly brown-tinted
- `Panel graphite`: raised dark surface for cards and shell
- `Subpanel graphite`: slightly lighter than panel for nested controls
- `Smoked copper`: default accent identity
- `Active copper`: live or focused state accent
- `Champagne`: restrained highlight for inner reflections and premium edge moments
- `Fog text`: primary readable text
- `Muted slate`: secondary copy, helper text, placeholders

### Color roles

- graphite carries structure and calm
- smoked copper carries brand identity
- active copper signals meaningful engagement
- champagne is for polish, not utility
- red, yellow, and green remain state colors and should not be replaced with copper

### Rules

- copper is an accent, not a flood fill
- use the strongest copper only for active or selected states
- helper copy should remain in muted neutral tones
- error, caution, and success should be clearly distinct from brand copper

## Material System

Primary surfaces should feel like smoked glass or dark acrylic, not matte blocks.

Each important surface should combine:

- soft dark fill
- thin outer border
- subtle inner highlight
- restrained lift shadow
- optional focus tint

### Surface levels

1. `Canvas`
   Page background and route shell.

2. `Hero surface`
   Main composer and the strongest owner-first surface.

3. `Card surface`
   Standard modules such as tasks, inbox, recent chats, routines.

4. `Micro surface`
   Pills, chips, compact rows, inline controls, menus.

### Border rules

- idle: graphite hairline with subtle transparency
- hover: faint copper haze
- focus: copper rim or inner edge
- active: copper emphasis with slightly brighter fill
- live processing: animated edge treatment only on the active surface

### Shadow rules

- prefer diffused lift over hard drop shadows
- shadows should separate layers, not dramatize them
- no neon halos

## Typography

Typography should feel composed and premium, not default-browser neutral.

### Roles

- `Hero title`: used sparingly, high confidence, slightly warm
- `Section title`: compact and precise
- `Body`: highly legible, quiet, neutral
- `Helper`: muted, light, supportive
- `Labels`: compact, uppercase only when signal value is high

### Rules

- preserve strong contrast for primary copy
- placeholders should be readable but subordinate
- helper text should support the main action and never dominate
- avoid mixing too many font sizes within one component

## Spacing And Radius

Spacing and curvature are part of brand perception.

### Spacing scale

- tight: inline icon gaps, chip padding, metadata rows
- base: row spacing, standard form spacing, control groups
- relaxed: standard cards
- spacious: hero surfaces and shell regions

### Radius scale

- micro controls: rounded but compact
- standard cards: soft, premium, consistent
- hero surfaces: largest radius in the system

### Rules

- within a component, align to one rail whenever possible
- helper text and placeholders should share the same content rail unless there is a strong reason not to
- do not let nested padding drift visually across states

## Shell Grammar

The shell is part of the product, not scaffolding.

### Top bar

- should feel more substantial than a generic header
- should use soft glass or blended material treatment
- should support sidebar control, inbox access, contextual actions
- should not feel thinner or visually weaker than the hero composer

### Sidebar

- must stay inside fixed visual limits
- must avoid awkward internal scrolling whenever possible
- workspace switching must feel integrated, not overlaid
- active navigation should be clearly highlighted

### Page canvas

- should present one primary action lane and one support context lane where appropriate
- avoid equal-weight dashboard grids

## Component Grammar

Use three main component classes.

### Hero panels

Used for:

- Today composer
- major owner-first creation moments

Characteristics:

- strongest material treatment
- most breathing room
- most deliberate motion

### Standard cards

Used for:

- tasks
- inbox
- routines
- recent work
- recent chats

Characteristics:

- medium emphasis
- balanced spacing
- accent only when state requires it

### Micro surfaces

Used for:

- pills
- icon buttons
- compact rows
- dropdown options
- chips

Characteristics:

- low noise
- tight alignment
- immediate affordance

## Interaction Rules

### Hover

- small lift or tint only
- should never change layout

### Focus

- should be unmistakable
- must be visible through border, glow, or fill shift

### Active and selected

- must use stronger contrast than hover
- should persist clearly without looking pressed forever

### Loading and processing

- use motion only on the active surface
- prefer edge shimmer, soft pulse, or subtle progression

### Empty states

- quiet, useful, owner-facing
- should suggest the next best action

### Error states

- should remain readable and calm
- never let the brand copper obscure error semantics

## Motion Rules

Baseline rule:

`idle is quiet, event moments are expressive, recovery is fast`

### Allowed motion

- staggered reveal on page load
- micro-lift on hover
- soft height expansion
- focused icon rotation or shimmer on activation
- brief success settle after action

### Avoid

- endless attention-seeking loops
- multiple competing animated accents in one region
- delayed or segmented animations that feel broken

## Content And Copy Rules

- prefer short, direct, owner-facing copy
- avoid corporate or admin-heavy phrasing
- action labels should be concrete
- helper text should be specific and unobtrusive

Examples:

- good: `Talk to an agent`
- good: `Choose an agent or attach a file`
- bad: `Initiate workspace communication workflow`

## Data Integrity And UX Safety

Premium feel is not visual only. It includes behavioral trust.

Every redesigned surface should preserve:

- selected workspace stability
- accurate active nav state
- predictable dropdown and menu dismissal
- safe empty, loading, and error fallbacks
- no silent data loss in forms or quick-entry flows

## Do And Don't

Do:

- align related text to a single visual rail
- reuse the same control grammar across pages
- escalate visual intensity only for meaningful states
- make active states obvious

Don't:

- create page-specific one-off button styles without system reason
- use absolute overlay menus where integrated expansion is more coherent
- let helper text or metadata drift off-grid
- ship visually premium surfaces with fragile state logic

## Rollout Rule

The approved rollout order is:

1. Today + shell
2. shared primitives and tokens
3. Inbox
4. Tasks
5. Chats
6. Routines

No downstream page redesign should invent a parallel visual language.
