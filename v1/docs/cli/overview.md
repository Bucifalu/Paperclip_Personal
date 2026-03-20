---
title: CLI Overview
summary: CLI setup and current compatibility surfaces
---

The Paperclip CLI currently handles:

- local setup
- diagnostics
- control-plane compatibility commands against the existing backend

## Usage

```sh
pnpm paperclipai --help
```

## Global Options

All commands support:

| Flag | Description |
|------|-------------|
| `--data-dir <path>` | Local Paperclip data root |
| `--api-base <url>` | API base URL |
| `--api-key <token>` | API authentication token |
| `--context <path>` | Context file path |
| `--profile <name>` | Context profile name |
| `--json` | Output as JSON |

Many current commands also accept `--company-id <id>` because the backend still uses company-scoped routes internally.

## Command Categories

The CLI currently has two broad categories:

1. setup and diagnostics
2. compatibility commands for the existing API

As V3 evolves, expect the CLI to shift toward:

- mission control
- tasks
- projects
- brain
- agents
- routines
- proposals
