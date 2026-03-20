# Agent Runtime Guide

Status: User-facing guide  
Last updated: 2026-03-14  
Audience: Operators setting up and running agents in Paperclip V3

## 1. What this system does

Agents in Paperclip execute through bounded runs.

Each run:

1. starts the configured adapter/runtime
2. gives it the current task/project/chat context
3. lets it work until it exits, times out, or is cancelled
4. stores results, usage, logs, and session state
5. updates the UI live

## 2. When an agent wakes up

An agent can be triggered by:

- schedule
- assignment
- direct chat activity
- manual invoke
- follow-up from review or proposal resolution

If an agent is already running, new wakeups should be merged instead of duplicating work.

## 3. What to configure per agent

### 3.1 Adapter choice

Common choices:

- `claude_local`
- `codex_local`
- `gemini_local`
- `process`
- `http`

For local adapters, the CLI is expected to already be installed and authenticated on the host machine.

### 3.2 Runtime behavior

Configure:

- `enabled`
- `intervalSec`
- assignment wakeups
- on-demand wakeups
- automation/routine wakeups

### 3.3 Working directory and execution limits

For local adapters, set:

- `cwd`
- `timeoutSec`
- `graceSec`
- env vars and extra args as needed

### 3.4 Identity and control files

Where useful, keep a clear split:

- `SOUL.md`
- `RULES.md`
- `TOOLS.md`
- `ROUTINES.md`
- adapter-specific files such as `CLAUDE.md`

## 4. Session resume behavior

Paperclip stores session IDs for resumable adapters where possible.

Use session reset when:

- prompt strategy changed significantly
- the agent is stuck in a bad loop
- you want a clean restart

## 5. Logs, status, and run history

For each run, Paperclip should capture:

- run status
- error text and logs
- usage/cost data where available
- session state for the next run

## 6. Security and risk notes

Local CLI adapters run on the host machine.

That means:

- prompts matter
- credentials and env vars matter
- working directory permissions matter
- internet and browser permissions matter

Use least privilege where possible and rely on review gates for sensitive actions.
