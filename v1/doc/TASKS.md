# Task and Work Model

Reference for how durable work should be modeled in Paperclip V3.

This document supersedes the older company/team-heavy task model as the target direction. Some current implementation details still use V1 entities such as `issues`, but the intended product model is centered on:

- personal workspace
- projects
- tasks
- delegations
- runs
- artifacts
- brain items
- routines
- proposals

---

## Product Hierarchy

```
Personal Workspace
  Projects
    Tasks
      Delegations
        Runs
      Artifacts
  Brain
  Routines
  Agents
```

The hierarchy should stay practical. Paperclip is not trying to become a generalized workflow engine with deep custom nesting everywhere.

---

## Tasks (Core Work Object)

A task is the primary durable unit of execution.

### Fields

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | uuid | yes | Primary key |
| `title` | string | yes | Short actionable summary |
| `description` | markdown/text | no | Work context |
| `status` | enum | yes | See lifecycle below |
| `priority` | enum | no | `critical`, `high`, `medium`, `low` |
| `projectId` | uuid | no | Parent project |
| `parentTaskId` | uuid | no | Optional parent task |
| `assigneeAgentId` | uuid | no | Single active assignee |
| `createdByUserId` | uuid | no | User origin |
| `createdByAgentId` | uuid | no | Agent origin |
| `startedAt` | timestamp | computed | First move into active execution |
| `completedAt` | timestamp | computed | Completion time |
| `cancelledAt` | timestamp | computed | Cancellation time |
| `createdAt` | timestamp | yes | |
| `updatedAt` | timestamp | yes | |

### Rules

- A task is owned by at most one active assignee at a time.
- A task may have a parent task, but deep nesting should stay rare.
- A task should usually belong to a project when it is part of a larger outcome.
- Useful output should land in artifacts, not only comments.

---

## Task Lifecycle

Recommended lifecycle:

```
planned -> delegated -> running -> waiting_review -> completed
              |            |
              |            -> blocked
              -> cancelled
```

### State meanings

- `planned`: known work, not yet actively routed
- `delegated`: assigned to a specialist or waiting for execution start
- `running`: active execution in progress
- `waiting_review`: output produced, waiting for human or `Leader` review
- `blocked`: cannot progress without intervention
- `completed`: outcome delivered
- `cancelled`: explicitly stopped

### Migration note

The current backend still uses V1 `issues` status fields in many places. Those remain compatibility surfaces until the richer V3 task model is implemented.

---

## Delegations

Delegation is an explicit handoff from the `Leader` or a specialist to another specialist.

### Fields

| Field | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `taskId` | uuid | Parent task |
| `fromAgentId` | uuid | Usually `Leader` |
| `toAgentId` | uuid | Specialist agent |
| `brief` | markdown/text | Compact tasking brief |
| `status` | enum | `queued`, `accepted`, `in_progress`, `returned`, `failed` |
| `resultSummary` | markdown/text | Returned synthesis |
| `createdAt` | timestamp | |
| `updatedAt` | timestamp | |

### Rules

- Delegate only when specialization is actually useful.
- Pass compact, distilled context, not raw transcript dumps.
- Returned work should usually produce an artifact or clear task update.

---

## Runs

A run is a concrete execution instance.

### Fields

| Field | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `taskId` | uuid | Optional task linkage |
| `delegationId` | uuid | Optional delegation linkage |
| `agentId` | uuid | Executing agent |
| `status` | enum | `queued`, `running`, `succeeded`, `failed`, `timed_out`, `cancelled` |
| `runtime` | string | `claude_local`, `codex_local`, `gemini_local`, etc. |
| `usageSummary` | json | Usage/burn data |
| `startedAt` | timestamp | |
| `finishedAt` | timestamp | |

Runs are execution records, not the main unit of planning.

---

## Artifacts

Artifacts are first-class outputs.

Common artifact types:

- plan
- report
- design doc
- summary
- screenshot
- diff
- file output
- browser trace

### Rules

- Prefer artifacts over long freeform log narratives.
- Tasks should link to artifacts when work produces something reviewable.
- Brain items may be distilled from artifacts after review.

---

## Brain Items

Brain items are reusable memory objects.

Examples:

- idea
- note
- source
- summary
- insight
- decision

### Rules

- Memory should improve future work, not just accumulate passively.
- A brain item can be promoted into a task or project.
- Task outputs can be distilled back into brain items.

---

## Projects

Projects group tasks toward a meaningful outcome.

### Fields

| Field | Type | Notes |
|---|---|---|
| `id` | uuid | |
| `name` | string | |
| `objective` | text | Desired outcome |
| `status` | enum | `backlog`, `planned`, `in_progress`, `completed`, `cancelled` |
| `leadAgentId` | uuid | Often `Leader`, but not required |
| `targetDate` | date | Optional |

### Rules

- A project is outcome-oriented, not just a bucket of tasks.
- Projects should accumulate tasks, artifacts, files, and related memory.

---

## Routines

Routines are recurring workflows.

Examples:

- daily brief
- weekly review
- inbox triage
- cleanup
- project follow-up

Routines should be first-class objects, not only hidden cron settings.

---

## Proposals

Proposals capture structural suggestions made by the `Leader` or other agents.

Examples:

- create a new agent
- enable a skill
- enable an MCP
- create a routine
- change routing or workflow structure

### Rules

- Low-risk, trusted local catalog actions may be auto-activated.
- High-burn, costly, or risky changes should become reviewable proposals.

---

## Principles

1. Durable work beats chat drift.
2. Delegation must be explicit.
3. Artifacts matter more than logs.
4. Memory and execution must feed each other.
5. Keep the model compact; avoid overbuilding team/workflow bureaucracy for V3.
