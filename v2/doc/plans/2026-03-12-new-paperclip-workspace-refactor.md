# New Paperclip Workspace Refactor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform Paperclip from a company control plane into a single-user workspace OS for life and project management, while preserving its best orchestration primitives: agent hierarchy, task execution, cost control, activity logging, and runtime continuity.

**Architecture:** Keep the existing execution engine, adapter system, task runtime state, and budget controls. Replace the product model and language from `company/org/CEO/approvals/goals/issues` to `workspace/areas/projects/tasks/gates/routines/memory/artifacts/integrations`, with a staged migration that preserves developer velocity and avoids a full rewrite of the orchestration layer.

**Tech Stack:** Node 20, TypeScript, Express, React, Vite, Drizzle ORM, PostgreSQL/PGlite, Vitest, Playwright, pnpm monorepo

---

Canonical copy: `NEW_PAPERCLIP_PLAN.md`

This plan intentionally mirrors the root-level document requested for this refactor. Use the root file for full detail.
