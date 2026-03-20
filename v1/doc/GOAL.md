# Paperclip

**Paperclip is personal mission control for digital work.**

We are building a system that helps one person coordinate projects, notes, files, research, routines, and a team of AI agents from one place. Every decision should serve that: make the system more useful, more trustworthy, more cumulative, and more practical in daily work.

## The Vision

Digital work is fragmented.

Ideas live in notes. Work lives in task apps. Context lives in chats. Files live in folders. Research lives in browser tabs. Agent sessions live in terminals. Every reset costs time, tokens, and attention.

Paperclip should unify those layers into one system:

- a mission-control home
- a second brain
- a project and task system
- a local workspace and file layer
- an adaptive `Leader` agent
- specialist agents that can work in parallel

The system should feel like a serious coworker, not a toy chatbot and not a rigid workflow engine.

## The Problem

Modern AI-assisted work is powerful but structurally weak:

- ideas are captured but not turned into execution
- execution produces outputs that do not reliably become reusable context
- agents can help, but their work becomes fragmented across chat windows and terminals
- model usage burns quietly when routing and context are sloppy
- files, tasks, memory, and research remain disconnected

## What This Is

Paperclip is the single place where you:

- **Turn ideas into work** — capture notes, promote them into tasks or projects, and execute
- **Work with multiple agents** — one `Leader`, many specialists, direct chat when useful
- **Keep reusable memory** — second-brain items, summaries, sources, and decisions
- **Manage real outputs** — files, docs, plans, reports, screenshots, and other artifacts
- **Control usage** — optimize runtime choice, context size, and burn before cost gets out of hand
- **Use the internet safely** — search by default, browser in bounded mode, review for sensitive actions

## Architecture

Paperclip has two product layers and one execution substrate.

### 1. Mission Control Layer

This is the user-facing system:

- home
- inbox
- projects
- tasks
- brain
- files
- routines

### 2. Orchestration Layer

This coordinates AI work:

- `Leader` routing
- specialist agents
- direct chat
- delegations
- runs
- proposals
- reviews
- usage policy

### 3. Execution Substrate

Agents run through adapters and local/runtime integrations, including tools like:

- `Gemini CLI`
- `Codex CLI`
- `Claude Code`
- browser/search providers
- local tools and MCP servers

The system should reuse the existing orchestration substrate aggressively while changing the product identity above it.

## Core Principle

You should be able to open Paperclip and immediately understand:

- what matters now
- what is already in motion
- what your agents are doing
- what needs your review
- what relevant context already exists
- and what the best next move is
