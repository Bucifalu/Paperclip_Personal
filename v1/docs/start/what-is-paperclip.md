---
title: What is Paperclip?
summary: Local-first mission control for digital work and AI agents
---

Paperclip is a `local-first personal mission control` for digital work.

It helps one person coordinate:

- projects and tasks
- notes and reusable memory
- files and local workspaces
- direct chat with AI agents
- delegated work across a `Leader` and specialist agents
- internet-enabled research
- model/runtime usage across tools like Claude Code, Codex, and Gemini CLI

## The Problem

AI-assisted work is fragmented.

Ideas live in notes. Tasks live elsewhere. Files are scattered across folders. Context is lost across terminals and chats. Agents can help, but their work becomes disconnected and expensive when routing and memory are weak.

Paperclip is meant to unify those layers.

## What Paperclip Does

Paperclip is the place where you:

- capture ideas and turn them into tasks or projects
- work with a `Leader` agent that can answer, plan, delegate, and propose
- keep a second brain of notes, sources, summaries, and decisions
- manage files, docs, and artifacts tied to real work
- control usage and model/runtime routing deliberately
- use internet search and bounded browser workflows by default

## Two Main Layers

### 1. Mission Control

The user-facing product surfaces:

- home
- inbox
- projects
- tasks
- brain
- files
- routines

### 2. Execution Substrate

Paperclip orchestrates external runtimes and tools, including:

- Claude Code
- Codex CLI
- Gemini CLI
- shell/process tools
- HTTP adapters
- FastMCP and external MCP servers

The product should reuse its orchestration substrate aggressively, but the user-facing identity is mission control, not company control plane.

## Core Principle

You should be able to open Paperclip and immediately understand:

- what matters now
- what your agents are doing
- what needs your review
- what context already exists
- and what the best next move is
