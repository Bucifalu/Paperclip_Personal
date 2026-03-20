# Paperclip V3.2 Design

## Status

`Paperclip V3.2` is the second serious attempt to define the next-generation product direction for this repository.

`V3.1` established useful principles:

- `Leader`-centric orchestration
- `Home`, `Projects`, and `Chat` as primary surfaces
- artifact-first outputs
- distilled memory
- usage-aware runtime selection

That was a strong correction to V1, but it remained too narrow for the intended product. It was framed as a `usable vertical slice`, while the target for `V3.2` is a `complete personal mission control` that still preserves operational discipline.

This document supersedes the earlier V3.1 direction where the two conflict.

## Source Synthesis

This design is grounded in:

- `doc/plans/v3.1/2026-03-14-paperclip-v3-design.md`
- `doc/plans/v3.1/2026-03-14-paperclip-v3-implementation.md`
- `doc/plans/v3.1/2026-03-14-paperclip-v3-tracker.md`
- `report/2026-03-14-paperclip-repo-analysis.md`
- `report/2026-03-14-openclaw-repo-analysis.md`
- `report/2026-03-14-antigravity-agent-manager-analysis.md`
- `report/2026-03-14-claude-cowork-analysis.md`
- `report/2026-03-14-second-brain-analysis.md`
- `report/2026-03-13-08-46-token-optimization-implementation.md`

The design borrows selectively:

- from `Paperclip`: strong control-plane substrate, approvals, activity, budgets, workspaces, local adapters
- from `OpenClaw`: direct agent voice, per-agent config, session/runtime discipline, dynamic agent behavior
- from `Antigravity`: inbox, artifact review loops, execution threads, operator-first mission control
- from `Cowork`: outcome-first execution, capability packs, visible planning, multi-surface work
- from `Second Brain`: distill-and-reuse memory instead of transcript hoarding

## Adaptation First Rule

`V3.2` should be implemented primarily as an adaptation of the existing Paperclip codebase, not as a rewrite layered on top of it.

The repo analysis already shows that Paperclip contains substantial substrate worth reusing:

- `company` scoping and top-level control-plane boundaries
- issue/task/comment/document/attachment flows
- approvals, activity logging, and cost tracking
- heartbeat orchestration and run/session handling
- adapter registry and local runtime integrations
- workspace and local file/runtime infrastructure
- embedded database and portability support

Therefore the default implementation posture must be:

1. reuse existing subsystem
2. rename or reframe existing subsystem
3. extend existing subsystem carefully
4. replace only when the existing subsystem is clearly the wrong shape

### What this means in practice

For each `V3.2` milestone, the implementation should explicitly decide whether a target feature is:

- an adaptation of an existing subsystem
- a thin wrapper over an existing subsystem
- a compatibility rename of an existing subsystem
- or a genuinely new subsystem that cannot be derived from what is already there

### High-risk areas to avoid duplicating

Based on `report/2026-03-14-paperclip-repo-analysis.md`, these are especially dangerous to rebuild casually in parallel:

- `server/src/services/heartbeat.ts`
- `server/src/services/issues.ts`
- `server/src/routes/access.ts`
- `server/src/services/workspace-runtime.ts`

If `V3.2` adds new behavior around these areas, it should prefer adaptation and refactoring over side-by-side replacement. Otherwise the product will accumulate competing models that drift and conflict.

## What Went Wrong In The First V3 Attempt

This section is an inference from the current repo state, V3.1 documents, and the attached analyses.

### 1. The product loop was still too narrow

`V3.1` optimized for a small `Leader`-first slice. That was good engineering discipline, but too small for the actual target product. It underweighted:

- freeform conversations
- agent proposals and agent growth
- inbox-driven review
- context debugging
- rich usage visibility
- workspace bootstrap and templates

### 2. `Leader` was too close to a system primitive

`V3.1` treated `Leader` as a product constant. The intended product does not work that way.

In `V3.2`:

- `Leader` is not default
- `Leader` is an agent created by the user inside a workspace
- `Leader` is configured like any other agent
- the difference is role assignment, not object type

### 3. Conversations were not first-class enough

The target product must support both:

- freeform, ChatGPT-like conversations
- structured project execution

If everything is forced into projects too early, the system becomes rigid. If everything stays in chat, the system loses durable work.

### 4. Usage-burn control was still mostly technical

The repo already contains important work on prompt/session/token optimization, but the product still needs explicit UX for:

- runtime selection rationale
- approval gates for expensive execution
- per-runtime usage visibility
- burn-aware delegation policy

### 5. Memory and context were conceptually right, but not yet product-anchored enough

The correct model is not:

- store everything
- search everything
- inject huge context by default

The correct model is:

- keep conversations as conversations
- distill durable memory when useful
- inject only the relevant memory layer
- show context provenance clearly

## Product Definition

### One-sentence definition

`Paperclip V3.2` is a `workspace-scoped personal mission control` that combines:

- freeform conversations
- structured projects
- configurable AI agents
- artifact-first execution
- second-brain memory
- bounded autonomy
- usage-aware orchestration

### What the product is

The product should feel like:

- a ChatGPT-style app for simple conversations
- a mission control dashboard for parallel agent work
- a second-brain assistant for reusable context
- a project/task workspace for real execution

### What the product is not

`V3.2` is not:

- only a board/task system
- only a chatbot
- only a second-brain vault
- only an agent runtime shell
- only a V1 company control plane with renamed labels

It must integrate those concerns coherently.

## Top-Level Scope

### Workspace replaces company

At product level, `Workspace` becomes the top-level scope.

`Workspace` is the modernized product meaning of the current `company` substrate.

It contains:

- `agents`
- `conversations`
- `projects`
- `tasks`
- `artifacts`
- `memory`
- `files`
- `inbox`
- `policies`

Internal `company` semantics may remain during migration as a compatibility boundary, but new product language and new UX should be `workspace`-first.

### Leader is not default

When a new workspace is created:

- the app should suggest creating the first `Leader`
- the user may skip
- the workspace must remain usable in a reduced mode without a `Leader`

`Leader` is a role assigned to a user-created agent.

## Core Product Model

`V3.2` has two equally real work modes.

### 1. Conversations

`Conversations` are freeform and may remain independent forever.

Use cases:

- quick questions
- exploratory research
- brainstorming
- unstructured thinking
- direct specialist work
- lightweight personal assistance

Rules:

- conversations are always `workspace-scoped`
- a conversation may stay independent
- `Leader` may propose promotion into durable work
- transcript is not auto-memory

### 2. Projects

`Projects` are structured execution containers.

Each project should support:

- objective
- status
- task list
- artifacts
- folder context
- participating agents
- project memory
- review items
- execution threads

Projects are where work becomes durable and inspectable.

## Primary Product Objects

The primary durable objects in `V3.2` are:

- `Workspace`
- `Conversation`
- `Project`
- `Task`
- `Artifact`
- `Memory Item`
- `Agent`
- `Inbox Item`
- `Approval`
- `Routine`

The important internal execution objects are:

- `Execution Thread`
- `Delegation`
- `Run`
- `Usage Decision`
- `Context Snapshot`
- `Proposal`

## Primary Surfaces

### Home

`Home` is the daily mission control surface.

It should contain:

- `Leader quick composer`
- `Active Agents`
- `Active Tasks`
- `Review Needed`
- `Agent Inbox`
- `Recent Artifacts`
- `Relevant Memory`
- `Continue Working`

Behavior:

- default input target is `Leader`
- `@agent` mentions override routing directly
- urgent or review-worthy events can surface directly
- everything else should land in `Inbox`

### Conversations

This is the freeform chat surface.

It must support:

- conversations with `Leader`
- direct conversations with specialists
- fully independent threads
- promotion into `Task`, `Project`, `Artifact`, or `Memory`

### Projects

This is the structured execution surface.

It must support:

- project detail
- tasks
- artifacts
- project folder
- execution threads
- linked memory
- approvals and review state

### Agents

This is the roster/configuration surface.

It must show, for each agent:

- role
- description
- runtime preference
- skills
- MCPs
- rules
- routines
- `SOUL.md`
- memory scope
- activity state
- usage posture

### Agent identity pack

`V3.2` should make the agent identity file model explicit instead of leaving it as scattered convention.

Current repo reality:

- adapters and UI already support an agent instructions path centered on `AGENTS.md`
- onboarding currently mentions sibling files such as `SOUL.md`, `HEARTBEAT.md`, and `TOOLS.md`
- product docs already define `SOUL.md`, `RULES.md`, `TOOLS.md`, and `ROUTINES.md`

`V3.2` should unify this into one inspectable identity pack:

- `AGENTS.md` as the top-level runtime instruction entrypoint used by adapters
- `SOUL.md` for stable identity, tone, working style, and decision posture
- `RULES.md` for hard constraints
- `TOOLS.md` for allowed tools and MCPs
- `ROUTINES.md` for recurring operating patterns
- `HEARTBEAT.md` where an adapter/runtime needs periodic-review behavior

These files are part of agent configuration. They are not substitutes for first-class product objects like projects, tasks, artifacts, or memory items.

### Memory

This is a support surface, not the center of the product.

Its primary roles:

- inspect durable memory
- fix bad memory
- browse important reusable context
- explain context injection sources

### Files

This is a context surface, not a general-purpose file manager.

It must support:

- project folders
- recent outputs
- relevant generated files
- quick context inspection

### Inbox

This is a first-class decision queue.

It contains:

- approvals
- blockers
- artifact reviews
- agent proposals
- capability proposals
- follow-ups
- important time-sensitive state changes

## Leader And Agent Model

### Leader role

The `Leader` is the orchestration role within a workspace.

It owns:

- input triage
- answer-vs-delegate decisions
- promotion suggestions
- task shaping
- specialist selection
- output synthesis
- memory distillation proposals
- continuity between conversations and projects

It does not own:

- mandatory execution of everything
- deterministic UI actions
- automatic runtime escalation
- hardcoded bootstrap identity

### Dynamic roster

The agent roster is not predefined.

Agents appear as work demands them.

Pattern:

1. a gap appears
2. `Leader` notices recurring need
3. `Leader` proposes a new agent
4. user approves or rejects
5. if approved, the agent is created and configured

This preserves flexibility without creating an uncontrolled swarm.

### Golden paths must be capability-first, not roster-first

`V3.2` should not assume a prebuilt team like `Research Specialist`, `CSV Specialist`, or `Electronics Specialist`.

The correct resolution order is:

1. identify the capability needed
2. check whether `Leader` can handle it directly
3. check whether an existing agent can handle it
4. only then propose creating a new specialist

This keeps the product aligned with a dynamic roster instead of silently drifting back into a fixed org chart.

### Leader must be able to author agent identity packs

When `Leader` proposes or creates a new agent, it should not stop at a name and role.

It must be able to draft the agent identity pack well:

- write or assemble `AGENTS.md`
- define `SOUL.md` clearly
- choose or draft `RULES.md`
- choose or draft `TOOLS.md`
- define `ROUTINES.md` where useful
- include `HEARTBEAT.md` only when the runtime pattern actually needs it

This is important because the current repo already depends on agent instruction files, but the contract is not yet centralized enough. `V3.2` should make this a first-class, reviewable workflow.

### Direct specialist access

The input model must support direct specialist work with minimal friction.

Pattern:

- no mention: send to `Leader`
- `@researchspecialist`: route directly
- `@csvspecialist`: route directly

Direct specialist work should still be promotable back into durable objects through the product.

## Usage Management

Usage control is a product invariant.

### Runtimes

The runtime routing model should support the intended posture:

- `Gemini CLI` for simple/cheap work
- `Codex CLI` for reliable general work
- `Claude Code CLI` for rare, heavy, high-value work

### Rules

The system must:

- avoid heavy runtimes for trivial tasks
- explain why a runtime was chosen
- show usage by runtime, by agent, and by workspace
- gate expensive execution when needed
- keep context compact by default

### Usage as policy, not just telemetry

`V3.2` should treat usage as a decision layer:

- routing policy
- burn threshold policy
- approval policy
- proactive execution policy

## Context And Memory Model

### Memory layers

`V3.2` should support:

- `Global Personal Memory`
- `Workspace Memory`
- `Project Memory`
- `Agent Memory`

The recommended model is mixed:

- global personal memory for user-wide preferences and stable working rules
- workspace memory for local operational context
- project memory for local project continuity
- agent memory for role-specific learning and working style

### Distilled memory only

The long-term memory model is:

- not transcript storage
- not indiscriminate retrieval
- not vectorized chaos by default

It is:

- distilled
- inspectable
- bounded
- promotable

`Leader` may propose distillation automatically, but raw transcript should not become durable memory by default.

### Context injection order

The correct context order is:

1. current conversation or current project
2. relevant workspace/project memory
3. relevant agent memory
4. global personal memory
5. broader retrieval only when needed

## Files And Folder Context

Projects should support a dedicated folder context.

That folder should:

- define relevant local files
- bound file-oriented context
- allow agent access to project-local files
- remain inspectable from the UI

`Files` is not intended to become a full explorer replacement.

## Additional Required Features

These features are not optional if `V3.2` is intended as a complete tool rather than a narrow slice.

- `Conversation -> promote to task/project/artifact/memory`
- `Artifact review loop`
- `Agent proposal loop`
- `Capability pack system`
- `Workspace bootstrap wizard`
- `Context inspector`
- `Usage panel per runtime / per agent / per workspace`
- `Inbox as a real surface`
- `Execution threads`
- `Routines and auditable scheduled jobs`
- `Web search provider selection`
- `Full agent config visibility from the UI`
- `Leaderless workspace mode`
- `Workspace templates`
- `Dependent subtasks and agent-to-agent handoffs inside one project task`
- `Inbox-based clarification loop during asynchronous multi-agent work`
- `Leader review pass before draft artifact delivery`

## Representative Golden Path - Project Task To Async Draft

This is a representative end-to-end scenario that `V3.2` should support well.

### Scenario

The user is in a university course workspace and already has a project for that course.

The teacher assigns a new task:

- prepare an Excel file
- include the sensors currently used in the project
- include two alternative options for each
- attach links
- compare prices
- justify why the chosen option is best

The user opens the existing project, creates the task, and assigns the `Leader`.

### Expected system behavior

1. `Leader` reads the project context and understands that this is a structured deliverable, not a casual chat answer.
2. `Leader` decomposes the work into at least two dependent capability paths:
   - a `research/source-gathering` capability to gather candidate sensors, links, price sources, and comparison notes
   - a `spreadsheet/tabular-formatting` capability to structure the findings into the required artifact
3. For each capability, `Leader` checks:
   - whether it can handle it directly
   - whether an existing agent can handle it
   - whether a new specialist proposal is required
4. If the source-gathering path needs a clarification, it sends a bounded question into `Inbox` rather than stalling silently or interrupting with unnecessary chatter.
5. The user answers the clarification asynchronously.
6. The source-gathering path completes its part and hands the results to the spreadsheet-formatting path.
7. The spreadsheet-formatting path produces the draft Excel or spreadsheet artifact.
8. That path flags completion back to `Leader`.
9. `Leader` performs a synthesis/review pass:
   - checks whether the draft matches the assignment
   - checks whether the comparison and recommendation are defensible
   - identifies obvious gaps
10. The user receives a notification that a draft artifact is ready for review.

### Why this scenario matters

This single flow proves that `V3.2` supports several core requirements at once:

- project-scoped execution
- automatic use of project context
- multi-agent delegation
- dynamic specialist creation only when a real capability gap exists
- dependency-aware subtasks
- inbox-based clarification
- agent-to-agent handoff
- artifact-first output
- leader review before delivery
- asynchronous progress while the user is away

If `V3.2` cannot do this kind of task well, it is not yet the product being aimed at.

## Policies

### Proactivity

The default proactive policy is conservative and event-driven.

Agents may interrupt directly for:

- blocker
- approval needed
- artifact ready
- important time-sensitive follow-up

Everything else should route to `Inbox`.

### Sensitive expansion

The following should be review-gated:

- create a new agent
- enable new MCPs or risky tools
- enable expensive runtime policies
- run heavy or destructive work
- activate sensitive routines

## Capability Packs

`V3.2` should support reusable packs such as:

- `Research`
- `CSV/Data`
- `Coding`
- `Electronics`

Each pack may define:

- suggested agent role
- default runtime preference
- skills
- MCPs
- rules
- review posture
- usage posture

## Anti-goals

Even as a "complete" product, `V3.2` should still avoid:

- enterprise multi-user expansion as primary scope
- marketplace/public ecosystem work
- generic autonomous background behavior
- transcript-heavy memory
- org-chart theater without real workflow value
- a general-purpose file manager
- invisible usage burn

## Success Criteria

`V3.2` is successful when the user can:

- create a workspace and optionally skip `Leader` setup
- have simple independent conversations immediately
- create/configure a `Leader` later
- work directly with specialists through mentions
- promote useful outputs into durable work
- manage structured projects with folder context
- inspect agents, memory, artifacts, and usage from the UI
- run with bounded usage and reviewable autonomy
- understand what the agents are doing and why

## Bottom Line

`Paperclip V3.2` should not be a rename of V1 and should not be a smaller `V3.1` with extra screens.

It should be the coherent merge of:

- `Paperclip` control-plane rigor
- `OpenClaw` agent directness and runtime discipline
- `Antigravity` mission-control review model
- `Cowork` outcome-first execution ergonomics
- `Second Brain` distill-and-reuse memory

The decisive structural choice is this:

`Conversations` and `Projects` are both first-class, inside a `Workspace`, with a configurable `Leader` role layered on top rather than hardcoded underneath.
