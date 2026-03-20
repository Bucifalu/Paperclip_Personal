---
title: Core Concepts
summary: Leader, agents, tasks, brain, and mission control
---

Paperclip V3 organizes work around a small set of connected concepts.

## User

There is one primary human operator.

V3 is optimized for single-user, local-first use first.

## Leader

The `Leader` is the default orchestration surface.

The `Leader` should:

- answer directly when possible
- turn ideas into tasks or projects
- delegate to specialist agents when delegation is useful
- propose new skills, MCPs, routines, or agents when the current setup is insufficient

## Specialist Agents

Specialist agents are focused workers such as:

- research
- planner
- writer
- coding
- browser
- file manager
- admin/routines

Each agent can have:

- adapter config
- role and specialization
- soul / identity instructions
- rules
- skills
- MCP access
- routines

## Tasks

Tasks are the main durable work objects.

They can include:

- plan
- subtasks
- delegations
- runs
- artifacts
- review state

Paperclip may still use older `issues` API and schema names during migration, but the intended product model is task-first.

## Projects

Projects hold larger outcomes and group related tasks, artifacts, files, and memory.

## Brain

The `Brain` is the reusable memory layer:

- notes
- ideas
- sources
- summaries
- insights
- decisions

Its purpose is reuse, not storage for its own sake.

## Heartbeats and Runs

Agents still execute through bounded runs/heartbeats.

A run can be triggered by:

- assignment
- schedule
- manual invoke
- mention/comment
- follow-up from review or approval

The important point for V3 is not the old heartbeat framing itself, but the durable loop it supports:

- work starts
- work produces artifacts
- artifacts are reviewed
- useful results return to memory

## Reviews and Proposals

Not every useful action should happen silently.

Paperclip supports:

- review of plans and outputs
- proposals for new agents, skills, MCPs, or routines
- review gates for sensitive or high-burn actions
