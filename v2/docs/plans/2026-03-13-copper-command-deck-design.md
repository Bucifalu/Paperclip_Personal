# Today Copper Command Deck Design

Date: 2026-03-13

## Status Note

This document captures the original copper command-deck direction.

The currently approved visual follow-up after live UI review is:

- `docs/plans/2026-03-13-today-liquid-glass-reactbits-design.md`
- `docs/plans/2026-03-13-today-liquid-glass-reactbits.md`

Use those documents for the current redesign work where they conflict with the voice-forward or pulse-based behaviors described below.

## Goal

Define the next visual and interaction wave for Paperclip's owner-facing `Today` surface so it feels like a premium workspace OS: calm, modern, alive, and highly legible.

This wave is intended to complement the approved `Today + Routines owner-first` direction, not replace it. The previous design defines information hierarchy and product scope. This document defines the visual language, layout system, motion rules, and third-party component strategy for the next UI pass.

## Product Direction

Recommended direction:

- `Today-first` as the hero product surface
- `modular dashboard` expressed as a disciplined command canvas
- `alive ambient control center` with a calm baseline
- `two asymmetric columns` on desktop, collapsing to one priority column on mobile
- `mixed modules with a strict grammar`
- `smoked copper` as both a brand accent and a live-state accent system

The page should feel closer to a personal AI workspace cockpit than to a traditional analytics dashboard.

## Core Design Principles

1. `Calm by default`
   The page should read clearly when nothing dramatic is happening.

2. `Alive on meaningful events`
   Motion and visual intensity should peak only for states such as listening, processing, new result arrival, completion, upload, or escalation.

3. `Owner-first hierarchy`
   The first question answered should be "What can I do now?" rather than "What happened everywhere?"

4. `Modular, not uniform`
   The page should have multiple module types, but all modules should obey the same visual system.

5. `Premium utility over spectacle`
   The interface can feel cinematic, but never at the expense of readability or speed of scanning.

## Recommended Layout

### Desktop

Use two asymmetric columns:

- `Primary column` at roughly `68%`
- `Secondary column` at roughly `32%`

Recommended module order:

Primary column:

1. `Hero composer`
2. `Running now`
3. `Today focus`
4. `Recent work stream`

Secondary column:

1. `Routines`
2. `Pending decisions`
3. `Agent presence`
4. `Memory cues`
5. `Context strip`

This keeps action-heavy surfaces in the primary lane and informational or owner-review surfaces in the support rail.

### Mobile

Collapse to a single priority column in this order:

1. `Hero composer`
2. `Running now`
3. `Today focus`
4. `Routines`
5. `Pending decisions`
6. `Agent presence`
7. `Memory cues`
8. `Context strip`

### Layout Rules

- avoid equal-width dashboard grids
- avoid giving all cards the same visual weight
- ensure one obvious `hero` module is present at all times
- use the right rail for context and review, not the main act of creation

## Module Grammar

Use exactly three module classes.

### 1. Hero panels

Used for:

- `Hero composer`
- optionally `Today focus`

Characteristics:

- largest radius
- strongest glass treatment
- more breathing room
- most expressive border treatment

### 2. Standard cards

Used for:

- `Running now`
- `Pending decisions`
- `Recent work stream`
- `Memory cues`

Characteristics:

- balanced padding
- moderate glass opacity
- accent only when state demands it

### 3. Micro strips and chips

Used for:

- `Agent presence`
- `Context strip`
- status rows
- compact routine indicators

Characteristics:

- minimal height
- low visual noise
- mostly typographic and iconographic

## Visual System

Recommended look:

`dark graphite glass with smoked copper intelligence`

### Base palette

- background: `#17181B`
- panel base: `#232428`
- raised surface: `#2B2D31`
- smoked copper: `#A8633A`
- active copper: `#C57A4A`
- champagne highlight: `#E2C3A6`
- primary text: `#F5EFE7`

These values are starting points, not locked tokens.

### Color roles

- `graphite` provides calm, structure, and density control
- `smoked copper` provides premium identity and focus accents
- `active copper` communicates live agent activity, voice states, and attention-worthy motion
- `champagne` is reserved for fine reflections, small highlights, and polished edge treatment

### Material recipe

Primary surfaces should read as `soft glass` or `smoked acrylic`, not matte plastic.

Each important surface should combine:

- a thin neutral outer border
- a subtle inner highlight
- a soft internal shadow
- optional state edge tint

### Borders and dynamic edges

Recommended border logic:

- `idle`: graphite hairline
- `hover`: faint copper haze
- `focus`: copper inner rim
- `live`: copper-to-champagne edge shimmer

Dynamic borders should only appear on focus states or live operational states. They should not become the default treatment for every card.

### Shadows and glow

- avoid heavy drop shadows
- prefer soft lift and haze
- keep glow diffused and metallic
- never let the page become neon

## Motion System

Recommended rule:

`baseline discreet, event moments cinematic`

### Idle motion

- nearly static
- ambient background drift only
- very soft breathing on live chips if needed

### Hover and focus

- micro lift
- stronger inner highlight
- edge tint

### Processing

- slow edge shimmer
- faint pulse
- optional waveform or dot matrix in voice surfaces

### Event moments

Use stronger motion only for:

- listening
- recording
- thinking
- uploading
- new result arrival
- completion
- handoff or escalation

These states may briefly become more cinematic before settling back to calm.

## Copper Accent System

Copper should operate on two layers simultaneously.

### Brand accent layer

Persistent, calm copper usage:

- selected navigation state
- focused composer edge
- emphasized counts
- important icons
- subtle separators

### Activity layer

Dynamic copper usage:

- listening
- speaking
- thinking
- live task execution
- uploading
- task completion moments

This makes copper a signature color without turning the entire product warm and noisy.

## Recommended Module Mapping

### Hero composer

Role:

- central point of task initiation and orchestration

State model:

- idle: neutral dark glass
- hover: faint copper rim
- focus: copper inner edge
- listening: stronger warm bloom and motion layer
- uploading: progress shimmer

Recommended content:

- `Start a task`
- voice affordance
- upload affordance
- quick-create actions

### Running now

Role:

- active delegated work

Behavior:

- standard cards
- live cards get very slow edge motion
- completed cards receive a short settle animation

### Today focus

Role:

- owner priority lane

Behavior:

- mostly static
- hierarchy and spacing should do more than animation

### Routines

Role:

- predictable cadence

Behavior:

- compact cards or strips
- due state can use a slightly denser copper accent

### Pending decisions

Role:

- attention hotspot

Behavior:

- stronger border tint than most modules
- avoid aggressive warning colors by default
- use warm copper urgency before reaching destructive semantics

### Agent presence

Role:

- alive but peripheral

Behavior:

- chips, strips, dots, or small state pills
- subtle pulse or shimmer only when truly active

### Memory cues and recent chats

Role:

- contextual recall

Behavior:

- quiet default state
- soft reveal or stagger only for newly surfaced content

## Third-Party Component Strategy

Use third-party component libraries selectively and with clear ownership.

### Aceternity UI

Recommended role:

`structural premium components`

Best-fit uses:

- `Hero composer` border treatments and panel emphasis
- `Running now` live card accents
- `Upload` affordance
- `Stateful CTA` interactions

Recommended categories to adapt:

- moving border or glowing edge effects
- file upload affordances
- stateful buttons
- expandable or focus-oriented cards

Avoid using Aceternity for:

- full-page marketing hero effects
- aggressive beams across the whole app
- 3D novelty interactions
- navbar patterns copied directly into the product shell

### ReactBits

Recommended role:

`ambient motion and alive states`

Best-fit uses:

- hero ambient background layer
- voice and listening bar
- thinking and processing states
- section or empty-state reveals
- agent-presence micro motion

Avoid using ReactBits for:

- dense operational tables
- routine form controls
- general navigation chrome
- every card in a list

### Library pairing rule

Do not stack both libraries heavily on the same surface.

For any given module:

- choose one library as the visible effect owner
- keep the other library supportive or absent

Recommended pairing:

- `Aceternity = architecture`
- `ReactBits = atmosphere`

## Suggested First-Wave Integration Points

Limit the first implementation wave to a small number of high-leverage surfaces:

1. `Hero composer`
2. `Voice/listening bar`
3. `Running now` live cards
4. `Onboarding or empty-state polish`

This is enough to define the new language without over-designing the entire app.

## Risks

### Risk 1: The page becomes too cinematic

Mitigation:

- keep strong motion limited to event states
- cap visible hero-level effects to one per viewport

### Risk 2: Copper overwhelms the interface

Mitigation:

- keep most surfaces graphite-first
- use copper as an accent system, not as a default fill

### Risk 3: ReactBits and Aceternity create visual inconsistency

Mitigation:

- give each library a narrow role
- normalize radii, spacing, borders, and shadows through local design tokens

### Risk 4: The page feels like a landing page instead of a workspace

Mitigation:

- bias every visual decision toward utility
- never sacrifice scanability for flourish

## Acceptance Criteria

- `Today` has a single obvious hero surface centered on task initiation.
- Desktop layout uses two asymmetric columns with a clear action lane and support rail.
- Mobile layout collapses to a single priority-first column.
- The UI uses three module classes only: hero panels, standard cards, micro strips.
- Copper works both as a calm brand accent and as a dynamic live-state accent.
- Motion is subtle in idle states and stronger only for meaningful events.
- Aceternity and ReactBits are used selectively with non-overlapping responsibilities.
- The resulting page feels premium and alive without becoming noisy or hard to scan.

## Relationship To Existing Today Design

This design is the visual and interaction language for the already approved owner-first `Today + Routines` wave.

Combined product stance:

- previous design answers `what information belongs on Today`
- this design answers `how Today should feel and behave`

## Implementation Notes From The Shipped Wave

The March 13, 2026 implementation landed with a few intentional adaptations:

- the support rail currently ships as `context strip + due routines + agent inbox + recent chats`
- `Daily note` ships as a hero-support panel, while `Today focus`, `Today tasks`, `Due routines`, `Agent inbox`, and `Recent chats` ship as standard cards
- `Today tasks` owns the live-card treatment through repo-owned `TodayLiveTaskCard`
- the hero surface includes a real `TodayVoiceBar` component even though the first wave still uses placeholder voice and upload actions
- copper chrome accents were extended beyond `Today` into the sidebar, workspace rail, and breadcrumb bar so the shell no longer fights the command-deck language

These changes preserve the document's core design intent:

- one obvious hero surface
- a 68/32 command canvas
- exactly three module classes
- calm idle state with selective event-driven motion
