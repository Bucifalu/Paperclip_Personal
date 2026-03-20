# Paperclip - Product Definition

## What It Is

Paperclip V3 is a `local-first personal mission control` for digital life and project management.

It combines:

- an adaptive `Leader` agent
- specialist agents
- direct chat with individual agents
- projects and tasks
- a second-brain memory layer
- files and local workspaces
- routines
- usage-aware orchestration

## Core Concepts

### User

There is one primary human operator.

V3 is optimized for single-user use first, with remote self-hosted access as a near-term extension.

### Leader Agent

The `Leader` is the default orchestration surface.

The `Leader` should:

- answer directly when possible
- decide whether input is a note, task, project, chat, or routine
- create plans and subtasks when useful
- delegate to specialist agents when delegation adds value
- propose new agents, skills, MCPs, or routines when needed
- activate trusted local capabilities directly when they are low-risk and low-burn

### Specialist Agents

Specialist agents are focused workers, for example:

- research
- planner
- writer
- coding
- browser
- file manager
- admin/routines

Each agent has:

- adapter type + config
- role and specialization
- capabilities description
- identity instructions
- rules
- skills
- MCP/tool access
- routine bindings

### Agent Identity Files

Paperclip should support agent-specific Markdown files where they are useful, but with a clear split of responsibility:

- `SOUL.md` for stable identity and working style
- `RULES.md` for hard constraints
- `TOOLS.md` for allowed tools and MCPs
- `ROUTINES.md` for recurring work patterns
- adapter-specific files like `CLAUDE.md` where required by the runtime

These files are part of the agent configuration model. They are not a substitute for first-class product objects like projects, tasks, brain items, runs, or proposals.

### Projects

A project is a container for a meaningful outcome.

A project can include:

- objective
- status
- tasks
- delegated work
- artifacts
- files
- notes and linked memory

### Tasks

Tasks are the primary durable work objects.

A task can have:

- plan
- subtasks
- delegations
- runs
- reviews
- artifacts
- linked files and brain items

### Brain

The `Brain` is the reusable memory layer.

It stores:

- notes
- ideas
- sources
- highlights
- summaries
- insights
- decisions

The purpose is not hoarding. The purpose is reuse.

### Files and Workspaces

Files are first-class because real work lands in files.

Workspaces provide execution context for:

- local repos
- project folders
- generated outputs
- agent-specific working directories

### Routines

Routines are recurring workflows such as:

- daily brief
- weekly review
- inbox triage
- project follow-up
- cleanup

### Proposals

Proposals are first-class objects.

Agents should be able to propose:

- a new task
- a new project
- a new agent
- a new skill
- a new MCP
- a new routine
- a structural change in how work is routed

## Principles

1. **Managed by default, direct when useful.**
   The main experience is user -> `Leader` -> orchestrated work. Direct chat with selected agents must remain available.

2. **Memory and execution are one loop.**
   Ideas become work. Work produces artifacts. Artifacts become reusable memory.

3. **Artifacts over transcripts.**
   Plans, docs, reports, diffs, screenshots, and structured summaries matter more than raw logs.

4. **Usage-aware orchestration.**
   Runtime and model choice must be optimized deliberately across cheap/simple, reliable, and deep-work paths.

5. **Internet enabled by default.**
   Search and fetch are normal. Browser work is bounded. Sensitive side effects require review.

6. **Calm mixed initiative.**
   Agents can message first, but the system should batch, prioritize, and reduce noise.

7. **Local-first, remote-capable.**
   The core experience should work perfectly on one machine before expanding to self-hosted remote access.

## User Flow

1. Capture an idea, note, link, file, or request
2. Let the system clarify whether it belongs in brain, task, project, or direct chat
3. Ask the `Leader` to answer, plan, or delegate
4. Review artifacts, proposals, and blockers
5. Store valuable outputs back into the brain
6. Reuse the context in future work

## Product Boundaries

**Do**

- build mission control, not a generic dashboard
- keep projects, tasks, brain, files, agents, and routines tightly connected
- support direct chat with agents without making chat the whole product
- treat skills, MCPs, rules, routines, and agent identity as configurable product objects
- optimize usage and context aggressively

**Do not**

- keep the product framed as a multi-company org-control plane
- turn the product into a generic chatbot with no durable work objects
- make raw logs the primary surface
- build enterprise RBAC or multi-user governance first
- let autonomy silently burn usage or trigger risky side effects without review

## Specific Design Goals

1. **Time-to-useful-work under 5 minutes**
   A new user should be able to capture an idea, turn it into a task, and get useful agent work quickly.

2. **Leader quality matters more than org-chart theater**
   Delegation, routing, and synthesis should feel smart and practical.

3. **Direct chat remains available**
   Users must be able to choose an agent and just talk to it when that is the right tool.

4. **Second brain must improve execution**
   Memory is not an archive. It must improve future work.

5. **Usage must be understandable**
   The system should make runtime choice and burn visible and optimizable.
