---
name: paperclip-create-agent
description: >
  Create or propose new agents in Paperclip V3. Use when you need to inspect
  existing agent configs, compare specialist roles, draft a new agent profile,
  and either create the agent directly or raise a proposal for review.
---

# Paperclip Create Agent Skill

Use this skill when you are asked to add a new agent to the Paperclip V3 personal team.

## Intent

The goal is not to expand an org chart for its own sake.

The goal is to add a specialist only when:

- the `Leader` should not handle the work directly
- the specialization is stable and reusable
- the expected value is greater than the usage and maintenance cost

## Workflow

1. Confirm the current operator/agent context.
2. Inspect existing agent roles and configs.
3. Check whether an existing agent, skill, or MCP would solve the problem first.
4. If not, define the new specialist clearly.
5. Decide whether this should be:
   - direct creation, if the environment already allows it
   - a proposal, if review is required

## Define The Agent

Capture:

- name
- role
- specialization
- reporting line (usually under `Leader` unless a specialist manager pattern already exists)
- adapter type
- runtime preference
- soul / identity
- rules
- skills
- MCP/tool access
- routines

## Decision Rule

Do NOT create a new agent if any of these are true:

- the `Leader` can answer directly
- the work is one-off and does not justify a persistent specialist
- an existing agent can be activated or reconfigured cheaply
- the capability can be expressed as a skill or MCP instead of a new agent

Create or propose the agent only when the specialization is recurring, meaningful, and clearly bounded.

## Output Quality Bar

Before creating or proposing a new agent, make sure the request answers:

- what problem this agent solves
- why the `Leader` should not keep handling it directly
- what capabilities it needs
- what runtime/model path it should prefer
- what usage/risk concerns exist
- whether an existing skill or MCP would be enough instead

## Migration Note

During V3 migration, some backend routes may still be company-scoped. That is acceptable as an implementation detail. The product language and agent reasoning should still remain V3-oriented:

- personal mission control
- leader + specialists
- tasks/projects/brain/artifacts
- proposals and reviews
