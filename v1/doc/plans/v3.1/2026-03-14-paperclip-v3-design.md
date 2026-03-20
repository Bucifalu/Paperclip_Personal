# Paperclip V3 Design

## Context

Paperclip V1 is a company-centric control plane for AI agents. The codebase already has useful substrate for adapters, runs, workspaces, documents, events, and local operation, but the product identity is wrong for the next version.

`Paperclip V3` should become a `local-hosted personal mission control` built for one user first.

The right V3.0 move is not "more platform." It is one daily-use loop that works reliably:

`capture -> Leader decision -> direct answer or delegation -> artifact -> continued work -> reusable context`

## Product Definition

### One-sentence definition

`Paperclip V3` is a `local-hosted, remote-capable personal mission control` where a `Leader` coordinates work across specialist agents, keeps active context coherent, and helps one user move from raw input to durable output.

### What "local-first" means here

For V3.0, `local-first` means:

- the app runs on the user's machine first
- local files and local workspaces are first-class
- primary durable state is hosted locally first
- the same instance should later be reachable remotely through self-hosting and Tailscale

It does **not** mean true offline-first AI execution. The product may still depend on external LLM runtimes authenticated through OAuth-backed CLI tools such as `Claude Code`, `Codex`, or `Gemini`.

### What V3.0 is

V3.0 is a `Leader-centric vertical slice`, not a full platform.

It should let the user:

- type one raw input into the system
- have the `Leader` decide what that input means
- get either a direct answer or a delegated result
- keep the result attached to real work
- recover the useful context later

### What V3.0 is not

V3.0 is not:

- a broad second-brain product
- a general-purpose file manager
- a multi-provider routing platform
- a full capability marketplace
- a workflow builder
- a generic "talk to many agents" shell

Those can come later if the first loop works.

## Target User

The real target for V3.0 is `the builder as primary operator`.

That user happens to mix:

- project management
- research
- note capture
- file-oriented work
- coding-adjacent execution

If the product is genuinely useful there every day, it can later generalize outward.

## Core Principles

- `Vertical slice before platform`
  Build one complete loop before building many horizontal subsystems.
- `Leader-centric, not Leader-universal`
  The `Leader` should own judgment, continuity, and coordination, but not every click.
- `Leader for ambiguity, UI for determinism`
  If an action requires judgment, use the `Leader`. If it is a direct deterministic action, do it in the UI.
- `Direct answer before delegation`
  The `Leader` should answer directly whenever delegation is unnecessary.
- `Specialists execute, Leader synthesizes`
  Specialists do focused work. The `Leader` frames, routes, and integrates the result.
- `Artifacts over transcripts`
  Useful output should become an artifact, not disappear inside chat history.
- `Memory as distillation`
  Reusable context should be distilled from work, not stored indiscriminately.
- `Event-driven proactivity`
  V3.0 should avoid idle polling and background chatter. Proactivity should come from meaningful state changes.
- `Usage-burn awareness`
  Optimize for low useful inference count, compact context, and minimal quota burn across OAuth-authenticated runtimes.

## The Three Interaction Modes

V3.0 should explicitly support three modes of interaction.

### 1. Leader Chat

This is the default entry point.

Use it for:

- ambiguous requests
- triage
- planning
- context-heavy follow-up
- coordinating work across specialists

The `Leader` decides what to do next.

### 2. Direct Specialist Chat

This is the manual override path.

Use it for:

- focused research
- focused coding
- focused browser work
- manual steering when the user already knows the right specialist

The `Leader` should not mediate the exchange in real time, but it should be able to see the useful result afterward.

### 3. Deterministic UI Actions

These should bypass the `Leader` entirely.

Examples:

- toggle task status
- rename a project
- edit a note
- navigate
- search a list

The product will feel slow and irritating if every deterministic action pays the `Leader tax`.

## V3.0 Product Surfaces

V3.0 should expose only `Home`, `Projects`, and `Chat` as primary surfaces.

### Home

The daily operating surface.

It should show:

- active projects
- items needing attention
- recent artifacts
- relevant memory for current work
- high-signal `Leader` updates

### Projects

Projects are the main durable execution containers.

Each project should contain:

- objective
- status
- tasks inline
- recent artifacts
- relevant memory
- contextual chat entry point

### Chat

Chat is the flexible work surface.

It should support:

- `Leader` chat
- direct specialist chat
- promotion of useful output into durable work

### Embedded Brain

The `Brain` exists in V3.0, but not as a primary surface.

It should behave as a distilled memory layer that appears where needed rather than as a separate place the user lives in all day.

## Leader-Centric Product Model

The `Leader` should be the primary coordination layer of the product.

### What the Leader owns

- intent classification
- active-context assembly
- direct answer vs. delegation judgment
- delegation brief construction
- output synthesis
- memory curation
- project continuity
- high-signal follow-up

### What the Leader does not own

- deep execution work
- long-form research
- long coding sessions
- browser-heavy workflows
- direct CRUD actions already represented in the UI
- routine scheduling once a routine is already defined

### Important nuance

The `Leader` should not "own the user's projects" in a product sense.

The user owns the work.

The `Leader` serves that work by keeping continuity and coordinating execution.

## Minimal V3.0 Object Model

User-facing V3.0 should stay as small as possible.

### Primary durable objects

- `Project`
- `Task`
- `Conversation`
- `Message`
- `Artifact`
- `Memory Item`

### Internal execution concepts

- `Leader decision`
- `Delegation`
- `Run`

Not every internal concept must become a separate major user-facing surface in V3.0.

## Leader Requirements

The biggest product risk is still treating the `Leader` as magic.

For V3.0, the `Leader` must be defined by three explicit contracts:

1. `Leader context`
2. `Leader output schema`
3. `Leader eval set`

These are separate because they solve different problems:

- `Context` controls what the `Leader` sees
- `Output schema` controls what the `Leader` is allowed to decide
- `Eval set` controls how the team checks whether the `Leader` is routing sanely

The first two are documented in:

- `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
- `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`

The concrete assembly mechanics and specialist contract are documented in:

- `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
- `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`

## Leader Decision Log

V3.0 should expose a visible `Leader Decision Log`.

Each important `Leader` action should show:

- what it decided
- why
- whether it answered directly or delegated
- what changed in durable state

This is not optional polish. It is required for trust and debugging.

## Runtime Strategy

V3.0 should use `one primary runtime path`.

The purpose is not perfect cost optimization. The purpose is predictability.

Recommendation:

- make one runtime path excellent first
- add other runtimes later only when the main loop works
- optimize for low usage burn, low latency, and compact context

Usage awareness in V3.0 should mean:

- avoid unnecessary `Leader` calls
- avoid unnecessary delegation
- compress context before sending it
- reuse summaries and artifacts before calling a model again
- avoid periodic proactive inference unless clearly worth the usage

## V3.0 Golden Paths

The initial product should optimize for three end-to-end flows:

1. `Capture -> Leader triage -> direct answer or delegated work -> artifact`
2. `Morning check-in -> see active work -> review result -> continue`
3. `Direct specialist chat -> useful output -> promote into project or memory`

Those are documented in:

- `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`

## What To Delay

The following should be delayed until the first loop is working in daily use:

- standalone `Brain` browsing UX
- standalone `Files` surface
- standalone `Routines` surface
- standalone `Agents` surface
- multi-provider usage routing
- deep capability management UI
- broad mixed-initiative behavior
- aggressive background inference

## Success Criteria For V3.0

V3.0 is successful when the builder can use it daily to:

- put one ambiguous request into the system
- have the `Leader` make a useful decision
- get back a useful answer or artifact
- continue the work inside a project
- recover the relevant context later

If the `Leader` is not useful, the product is not useful, regardless of how many supporting systems exist.
