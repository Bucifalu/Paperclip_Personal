# Paperclip Repository Analysis

Date: 2026-03-14  
Repo analyzed: `D:\Projects\Paperclip\v1`  
Scope: repo structure, module roles, communication paths, data flow, and implementation maturity

## 1. Executive Summary

Paperclip is already much more than a simple task board. In the current snapshot it is a multi-package control plane for AI-agent companies, with:

- a Node/Express server that owns auth, orchestration, storage, heartbeats, approvals, cost accounting, company import/export, invite/join flows, and live events
- a React board UI that is company-aware, route-prefixed by company issue prefix, and wired to live WebSocket invalidation + toasts
- a shared contracts layer (`packages/shared`) that keeps API paths, constants, validators, and types synchronized
- a DB package (`packages/db`) that owns Drizzle schema, migrations, embedded-Postgres bootstrapping, and backup/migration runtime
- a CLI (`cli/`) that handles onboarding, doctoring, config, worktrees, local execution, and direct control-plane API commands
- an adapter ecosystem (`packages/adapters/*`) for local coding agents and external runtimes

The architecture is coherent: `ui` and `cli` are both thin clients over `server`, `server` is thin over `packages/db` + `packages/shared`, and adapter packages plug into all three surfaces through registries.

The most important product reality is this:

- the repo already implements a strong control-plane core
- it also contains extra complexity beyond the V1 spec, especially around onboarding, invites, join requests, project workspaces, git worktrees, and adapter-managed runtime services
- some long-horizon product ideas are still only partially represented or remain aspirational

## 2. What The Application Actually Does

At runtime, Paperclip acts as the operating layer of an AI company:

1. A human board creates one or more companies.
2. Each company gets agents, projects, goals, issues, approvals, budgets, and activity logs.
3. Agents are invoked through heartbeats, either by local process adapters, local coding-agent adapters, or remote gateway/webhook style adapters.
4. Agents work through issues/comments/documents/attachments instead of free-form chat.
5. Every important mutation is logged into activity and optionally broadcast live to the board UI.
6. Cost events accumulate against agents and companies; budget overrun can auto-pause agents.
7. Optional invite/join flows allow human or agent principals to join a company in governed fashion.

In one sentence: Paperclip is not an agent runtime, but a company-scoped orchestration, governance, and observability layer for agent runtimes.

## 3. High-Level Runtime Architecture

### 3.1 Main runtime loop

- `server/src/index.ts` loads config, starts embedded or external Postgres, applies migrations, initializes auth mode, constructs Express, starts WebSocket live events, starts heartbeat scheduler, and schedules DB backups.
- `server/src/app.ts` composes middleware, auth actor resolution, API routes, and either static UI serving or Vite middleware serving in dev.
- `ui/src/main.tsx` mounts React, React Query, company context, live updates, routing, dialog/panel/sidebar state, and theme/toast providers.
- `ui/src/App.tsx` gates access via health/auth bootstrap checks, then routes into company-prefixed board pages.

### 3.2 Dependency graph

- `packages/shared` is the contract spine.
  Used by: `server`, `ui`, `cli`, `packages/db`
- `packages/db` is the persistence spine.
  Used by: `server`, `cli`
- `packages/adapters/*` are pluggable runtime integrations.
  Used by: `server`, `ui`, `cli`
- `server` is the execution/orchestration boundary.
  Used by: browser UI and CLI over HTTP/WebSocket; local CLI also imports some server utilities
- `ui` is the board interface.
  Talks only to `server`
- `cli` is the operator/local-agent utility layer.
  Talks to `server` API and uses local config/database runtime helpers

### 3.3 Data stores

- Primary relational store: PostgreSQL
- Default local DB: embedded Postgres, auto-managed by server when `DATABASE_URL` is unset
- File/object storage: local disk by default, S3-compatible optional
- In-memory eventing: local `EventEmitter` for live company events
- In-memory process tracking: running heartbeat processes and runtime services

## 4. Top-Level Repo Inventory

### 4.1 Root files

| Path | Role |
|---|---|
| `.dockerignore` | Excludes files from container builds. |
| `.env.example` | Example environment configuration for external Postgres and runtime setup. |
| `.gitignore` | Git ignore rules for generated/runtime files. |
| `.mailmap` | Author identity normalization for git history. |
| `.npmrc` | pnpm/npm workspace behavior. |
| `AGENTS.md` | Contributor instructions and repo-specific engineering rules. |
| `CONTRIBUTING.md` | Contribution policy and workflow guidance. |
| `docker-compose.quickstart.yml` | Quickstart container orchestration. |
| `docker-compose.yml` | Local Docker Postgres/services setup. |
| `Dockerfile` | Main Paperclip image definition. |
| `Dockerfile.onboard-smoke` | Specialized image for onboarding/smoke flows. |
| `LICENSE` | MIT license. |
| `package.json` | Root workspace scripts: dev, build, typecheck, tests, migrations, release, smoke tests, docs dev. |
| `pnpm-lock.yaml` | Dependency lockfile. |
| `pnpm-workspace.yaml` | Workspace package boundaries. |
| `README.md` | Public-facing project overview, quickstart, roadmap. |
| `tsconfig.base.json` | Shared TS compiler base configuration. |
| `tsconfig.json` | Root TS solution config. |
| `vitest.config.ts` | Root test configuration. |

### 4.2 Top-level folders

| Folder | Role |
|---|---|
| `.agents/` | Repo-local skills for contributor workflows. |
| `.changeset/` | Release/versioning metadata for package publishing. |
| `.claude/` | Tooling/editor context for Claude-related workflows. |
| `.github/` | GitHub Actions workflows. |
| `cli/` | Published `paperclipai` CLI. |
| `doc/` | Internal product/engineering documentation and plans. |
| `docs/` | Public docs site source (Mintlify-like docs structure). |
| `docker/` | Auxiliary Docker files for smoke/integration setups. |
| `packages/` | Shared libraries, DB package, adapter packages. |
| `releases/` | Release notes artifacts. |
| `report/` | Internal analysis/implementation reports. |
| `scripts/` | Dev/build/release/smoke automation scripts. |
| `server/` | Express API and orchestration services. |
| `skills/` | Paperclip-distributed runtime skills exposed to agents. |
| `tests/` | End-to-end browser tests. |
| `ui/` | React board application. |

## 5. Server Module Analysis

### 5.1 `server/` root

| Path | Role |
|---|---|
| `server/package.json` | Server package metadata; build, dev, UI bundling hooks, publish config. |
| `server/tsconfig.json` | Server TS config. |
| `server/vitest.config.ts` | Server test config. |
| `server/CHANGELOG.md` | Server package changelog. |

### 5.2 `server/src/` top-level files

| File | Role |
|---|---|
| `agent-auth-jwt.ts` | Creates/verifies local agent JWTs used by local adapters. |
| `app.ts` | Express composition root: middleware, auth wiring, route mounting, Vite/static UI serving. |
| `attachment-types.ts` | Attachment MIME-type and size policy. |
| `board-claim.ts` | Local-trusted to authenticated board ownership claim flow. |
| `config-file.ts` | Config file read/write helpers. |
| `config.ts` | Effective runtime config resolution from env/config files/defaults. |
| `errors.ts` | Typed HTTP/domain error helpers. |
| `home-paths.ts` | Resolves Paperclip home/instance/workspace paths. |
| `index.ts` | Server process entrypoint; DB bootstrap, migrations, auth init, heartbeat scheduler, backups, listen loop. |
| `log-redaction.ts` | Redacts sensitive/current-user text in logs/transcripts. |
| `paths.ts` | Path helpers for runtime directories. |
| `redaction.ts` | Generic secret redaction utilities. |
| `startup-banner.ts` | CLI startup banner and runtime summary. |
| `ui-branding.ts` | Applies per-instance/worktree branding into served UI HTML. |

### 5.3 `server/src/adapters/`

This folder is the server-side adapter runtime registry.

| File | Role |
|---|---|
| `codex-models.ts` | Dynamic/local model discovery helpers for Codex adapter. |
| `cursor-models.ts` | Dynamic/local model discovery helpers for Cursor adapter. |
| `index.ts` | Adapter exports. |
| `registry.ts` | Central adapter registry used by heartbeat service. |
| `types.ts` | Server adapter type shim over `@paperclipai/adapter-utils`. |
| `utils.ts` | Shared adapter parsing/coercion helpers used during execution. |
| `http/index.ts` | Built-in HTTP adapter module export. |
| `http/execute.ts` | Outbound HTTP wake/invoke execution logic. |
| `http/test.ts` | HTTP adapter environment/test helpers. |
| `process/index.ts` | Built-in process adapter module export. |
| `process/execute.ts` | Child-process spawn/stream/cancel execution logic. |
| `process/test.ts` | Process adapter environment/test helpers. |

### 5.4 `server/src/auth/`

| File | Role |
|---|---|
| `better-auth.ts` | Better Auth integration for authenticated mode session auth. |

### 5.5 `server/src/middleware/`

| File | Role |
|---|---|
| `auth.ts` | Resolves request actor as board, agent, or none using session or bearer token. |
| `board-mutation-guard.ts` | Enforces board-only mutation constraints where required. |
| `error-handler.ts` | Express error serialization. |
| `index.ts` | Middleware export barrel. |
| `logger.ts` | Pino HTTP logger configuration. |
| `private-hostname-guard.ts` | Restricts authenticated/private access to allowed hostnames. |
| `validate.ts` | Zod request body/query validation middleware. |

### 5.6 `server/src/realtime/`

| File | Role |
|---|---|
| `live-events-ws.ts` | WebSocket server upgrade/auth logic; subscribes clients to company live events. |

### 5.7 `server/src/routes/`

Each route module is thin and delegates real logic to services.

| File | Role |
|---|---|
| `access.ts` | Invites, join requests, member permissions, instance-admin company access, skill exposure, bootstrap flows. |
| `activity.ts` | Activity log endpoints. |
| `agents.ts` | Agent CRUD, keys, status transitions, test env, wakeup, runtime session reset. |
| `approvals.ts` | Approval CRUD, resolution, comments. |
| `assets.ts` | Asset-related endpoints beyond issue attachment surface. |
| `authz.ts` | Reusable route-side authorization assertions (`assertBoard`, `assertCompanyAccess`, actor info). |
| `companies.ts` | Company CRUD, stats, import/export preview/apply. |
| `costs.ts` | Cost events, summaries, budgets. |
| `dashboard.ts` | Dashboard summary endpoint. |
| `goals.ts` | Goal CRUD. |
| `health.ts` | Health/bootstrap/deployment state endpoint. |
| `index.ts` | Route export barrel. |
| `issues-checkout-wakeup.ts` | Checkout wakeup policy helper. |
| `issues.ts` | Largest task surface: issues, checkout/release, comments, labels, documents, read-state, attachments, issue-linked approvals. |
| `llms.ts` | LLM/model metadata and adapter model discovery endpoints. |
| `projects.ts` | Project CRUD and workspace configuration. |
| `secrets.ts` | Company secret CRUD/versioning routes. |
| `sidebar-badges.ts` | Counts/badges for nav/sidebar/inbox surfaces. |

### 5.8 `server/src/secrets/`

| File | Role |
|---|---|
| `external-stub-providers.ts` | Placeholder secret providers beyond local encrypted mode. |
| `local-encrypted-provider.ts` | Local encrypted secret material provider. |
| `provider-registry.ts` | Secret provider selection. |
| `types.ts` | Secret provider interfaces. |

### 5.9 `server/src/services/`

This is the real business-logic core.

| File | Role |
|---|---|
| `access.ts` | Memberships, grants, instance admin roles, company access control. |
| `activity-log.ts` | Central mutation activity writer. |
| `activity.ts` | Activity queries/filtering. |
| `agent-permissions.ts` | Agent permission helpers. |
| `agents.ts` | Agent CRUD, approval activation, status transitions, API key creation, adapter config revisions. |
| `approvals.ts` | Approval lifecycle, comment threads, hire approval activation. |
| `assets.ts` | Asset metadata service. |
| `companies.ts` | Company CRUD, cascading delete, issue prefix allocation, stats. |
| `company-portability.ts` | Company import/export package logic. |
| `costs.ts` | Cost event ingestion, rollups, budget enforcement. |
| `dashboard.ts` | Dashboard summary aggregation. |
| `documents.ts` | Issue-linked editable documents and revision history. |
| `execution-workspace-policy.ts` | Project/issue execution workspace parsing and defaulting. |
| `goals.ts` | Goal CRUD and default-goal resolution. |
| `heartbeat-run-summary.ts` | Condensed run result summarization. |
| `heartbeat.ts` | Core orchestration loop: queueing, coalescing, run execution, logs, usage, session persistence, wakeups, scheduler, cancellation. |
| `hire-hook.ts` | Post-hire notifications/hooks. |
| `index.ts` | Service export barrel. |
| `issue-approvals.ts` | Junction between issues and approvals. |
| `issue-goal-fallback.ts` | Goal fallback resolution for issues/projects. |
| `issues.ts` | Issue CRUD, filtering, checkout atomicity, session ownership, labels, comments, attachments, unread/read state, ancestor resolution. |
| `live-events.ts` | In-memory company event bus. |
| `projects.ts` | Project CRUD and workspace retrieval. |
| `run-log-store.ts` | Run log persistence/readback. |
| `secrets.ts` | Secret CRUD/versioning/redaction logic. |
| `sidebar-badges.ts` | Sidebar badge aggregation. |
| `workspace-runtime.ts` | Worktree realization, runtime service provisioning, adapter-managed service persistence, workspace-ready comments. |

### 5.10 `server/src/storage/`

| File | Role |
|---|---|
| `index.ts` | Storage exports and registry lookup. |
| `local-disk-provider.ts` | Local disk object storage backend. |
| `provider-registry.ts` | Storage provider selection from config. |
| `s3-provider.ts` | S3-compatible object storage backend. |
| `service.ts` | Storage service wrapper that enforces company prefixing, object key building, hashing, CRUD mediation. |
| `types.ts` | Storage interfaces. |

### 5.11 `server/src/types/`

| File | Role |
|---|---|
| `express.d.ts` | Express request actor type augmentation. |

### 5.12 `server/src/__tests__/`

These are mostly service/route regression tests. Their role is important because they show what maintainers consider invariants.

| File | What it guards |
|---|---|
| `activity-routes.test.ts` | Activity endpoint correctness. |
| `adapter-models.test.ts` | Adapter model listing behavior. |
| `adapter-session-codecs.test.ts` | Adapter session serialization/deserialization. |
| `agent-auth-jwt.test.ts` | Local agent JWT auth behavior. |
| `agent-shortname-collision.test.ts` | Agent naming collision handling. |
| `approval-routes-idempotency.test.ts` | Approval resolution idempotency. |
| `approvals-service.test.ts` | Approval service transitions. |
| `attachment-types.test.ts` | Attachment validation policy. |
| `board-mutation-guard.test.ts` | Board mutation enforcement. |
| `claude-local-adapter-environment.test.ts` | Claude local adapter env checks. |
| `claude-local-adapter.test.ts` | Claude adapter execution/integration shape. |
| `codex-local-adapter-environment.test.ts` | Codex adapter env checks. |
| `codex-local-adapter.test.ts` | Codex adapter execution contract. |
| `codex-local-execute.test.ts` | Codex process execution details. |
| `codex-local-skill-injection.test.ts` | Codex runtime skill injection. |
| `companies-route-path-guard.test.ts` | Company route malformed path handling. |
| `cursor-local-adapter-environment.test.ts` | Cursor adapter env checks. |
| `cursor-local-adapter.test.ts` | Cursor adapter contract. |
| `cursor-local-execute.test.ts` | Cursor execution details. |
| `cursor-local-skill-injection.test.ts` | Cursor skill injection. |
| `documents.test.ts` | Issue document CRUD/revision behavior. |
| `error-handler.test.ts` | Error serialization. |
| `execution-workspace-policy.test.ts` | Workspace policy parsing/defaulting. |
| `forbidden-tokens.test.ts` | Forbidden token checks in outputs/config. |
| `gemini-local-adapter-environment.test.ts` | Gemini adapter env checks. |
| `gemini-local-adapter.test.ts` | Gemini adapter contract. |
| `gemini-local-execute.test.ts` | Gemini execution details. |
| `health.test.ts` | Health route status output. |
| `heartbeat-run-summary.test.ts` | Run summary reduction. |
| `heartbeat-workspace-session.test.ts` | Heartbeat session/workspace persistence. |
| `hire-hook.test.ts` | Hire hook behavior. |
| `invite-accept-gateway-defaults.test.ts` | OpenClaw gateway invite normalization. |
| `invite-accept-replay.test.ts` | Invite replay semantics. |
| `invite-expiry.test.ts` | Invite expiration logic. |
| `invite-join-manager.test.ts` | Join approval manager resolution. |
| `invite-onboarding-text.test.ts` | Invite onboarding docs generation. |
| `issue-goal-fallback.test.ts` | Goal fallback logic. |
| `issues-checkout-wakeup.test.ts` | Checkout wakeup policy. |
| `issues-user-context.test.ts` | Unread/touched-by-user issue context. |
| `log-redaction.test.ts` | Current-user text redaction. |
| `openclaw-gateway-adapter.test.ts` | OpenClaw gateway adapter contract. |
| `openclaw-invite-prompt-route.test.ts` | OpenClaw invite prompt generation. |
| `opencode-local-adapter-environment.test.ts` | OpenCode env checks. |
| `opencode-local-adapter.test.ts` | OpenCode adapter contract. |
| `paperclip-env.test.ts` | Env/config behavior. |
| `paperclip-skill-utils.test.ts` | Paperclip skill utility behaviors. |
| `private-hostname-guard.test.ts` | Private hostname guard. |
| `project-shortname-resolution.test.ts` | Project route key resolution. |
| `redaction.test.ts` | Generic redaction behavior. |
| `storage-local-provider.test.ts` | Local storage provider correctness. |
| `ui-branding.test.ts` | UI branding transforms. |
| `workspace-runtime.test.ts` | Runtime services and execution workspace behavior. |

## 6. UI Module Analysis

### 6.1 `ui/` root

| Path | Role |
|---|---|
| `components.json` | shadcn/Radix component metadata. |
| `index.html` | Vite HTML template. |
| `package.json` | UI package dependencies and build scripts. |
| `tsconfig.json` | UI TS config. |
| `vite.config.ts` | Vite build/dev config. |
| `vitest.config.ts` | UI test config. |

### 6.2 `ui/public/`

This folder is static branding/runtime browser assets, not business logic.

- `android-chrome-*.png`, `apple-touch-icon.png`, `favicon*`, `site.webmanifest`: favicon/PWA assets
- `sw.js`: service worker registration target
- `worktree-favicon*`: alternate branding when running in isolated worktree mode
- `brands/opencode-logo-dark-square.svg`, `brands/opencode-logo-light-square.svg`: adapter brand assets

### 6.3 `ui/src/` top-level

| File | Role |
|---|---|
| `App.tsx` | Main route tree, access gating, company-prefix routing, onboarding mount. |
| `index.css` | Global styling/theme CSS. |
| `main.tsx` | React bootstrap and provider composition. |

### 6.4 `ui/src/adapters/`

This mirrors server adapter selection on the UI side for config forms and stdout parsing.

Common pattern per adapter:

- `config-fields.tsx`: adapter-specific form inputs
- `index.ts`: exports adapter UI module
- `build-config.ts`: transforms form state into adapter config JSON where relevant
- `parse-stdout.ts`: parses adapter stdout line format where relevant

Shared files:

| File | Role |
|---|---|
| `index.ts` | UI adapter exports. |
| `local-workspace-runtime-fields.tsx` | Shared workspace-runtime config form elements. |
| `registry.ts` | UI adapter registry. |
| `runtime-json-fields.tsx` | Raw runtime config JSON editing UI. |
| `transcript.ts` | Transcript formatting helpers. |
| `types.ts` | UI adapter module types. |

Adapter subfolders:

- `claude-local/`
- `codex-local/`
- `cursor/`
- `gemini-local/`
- `http/`
- `openclaw-gateway/`
- `opencode-local/`
- `pi-local/`
- `process/`

Each subfolder matches an adapter type exposed by the server registry.

### 6.5 `ui/src/api/`

These are thin typed wrappers over `/api`.

| File | Role |
|---|---|
| `access.ts` | Invites, join requests, membership/admin access calls. |
| `activity.ts` | Activity log calls. |
| `agents.ts` | Agent API calls. |
| `approvals.ts` | Approval API calls. |
| `assets.ts` | Asset upload/download helpers. |
| `auth.ts` | Session/auth calls. |
| `client.ts` | Base fetch wrapper with JSON/error handling and cookies. |
| `companies.ts` | Company CRUD/import/export calls. |
| `costs.ts` | Cost summary/event calls. |
| `dashboard.ts` | Dashboard summary calls. |
| `goals.ts` | Goal calls. |
| `health.ts` | Health/bootstrap status call. |
| `heartbeats.ts` | Heartbeat run/log calls. |
| `index.ts` | API barrel. |
| `issues.ts` | Issue/task/document/comment/attachment calls. |
| `projects.ts` | Project/workspace calls. |
| `secrets.ts` | Company secret calls. |
| `sidebarBadges.ts` | Sidebar badge counts. |

### 6.6 `ui/src/components/`

Logic-bearing feature components:

| File | Role |
|---|---|
| `ActiveAgentsPanel.tsx` | Dashboard-style active agent panel. |
| `ActivityCharts.tsx` | Activity visualizations. |
| `ActivityRow.tsx` | Activity stream row. |
| `agent-config-defaults.ts` | Default agent form values. |
| `agent-config-primitives.tsx` | Shared agent config form pieces. |
| `AgentConfigForm.tsx` | Main agent configuration editor. |
| `AgentIconPicker.tsx` | Agent icon selection UI. |
| `AgentProperties.tsx` | Agent detail property editor/view. |
| `ApprovalCard.tsx` | Approval summary card. |
| `ApprovalPayload.tsx` | Approval payload renderer. |
| `AsciiArtAnimation.tsx` | Decorative/empty-state animation. |
| `BreadcrumbBar.tsx` | Breadcrumb UI. |
| `CommandPalette.tsx` | Keyboard command palette. |
| `CommentThread.tsx` | Issue/approval comment thread UI. |
| `CompanyPatternIcon.tsx` | Company identity icon rendering. |
| `CompanyRail.tsx` | Company-oriented side navigation rail. |
| `CompanySwitcher.tsx` | Company selector. |
| `CopyText.tsx` | Copy-to-clipboard helper UI. |
| `EmptyState.tsx` | Empty-state surface. |
| `EntityRow.tsx` | Generic entity list row. |
| `FilterBar.tsx` | Shared filter controls. |
| `GoalProperties.tsx` | Goal detail properties. |
| `GoalTree.tsx` | Goal hierarchy view. |
| `Identity.tsx` | Identity/avatar/name badge display. |
| `InlineEditor.tsx` | Inline text editor. |
| `InlineEntitySelector.tsx` | Inline entity picker. |
| `InstanceSidebar.tsx` | Instance-level navigation. |
| `IssueDocumentsSection.tsx` | Issue-linked documents UI. |
| `IssueProperties.tsx` | Issue property editor. |
| `IssueRow.tsx` | Issue list row. |
| `IssuesList.tsx` | Issue list container. |
| `KanbanBoard.tsx` | Kanban board surface for issues. |
| `Layout.tsx` | Main app layout shell. |
| `LiveRunWidget.tsx` | Active run/live log summary widget. |
| `MarkdownBody.tsx` | Rendered markdown body. |
| `MarkdownEditor.tsx` | Rich markdown editor. |
| `MetricCard.tsx` | Metric/stat card. |
| `MobileBottomNav.tsx` | Mobile nav shell. |
| `NewAgentDialog.tsx` | New agent dialog. |
| `NewGoalDialog.tsx` | New goal dialog. |
| `NewIssueDialog.tsx` | New issue dialog. |
| `NewProjectDialog.tsx` | New project dialog. |
| `OnboardingWizard.tsx` | First-run and add-company/agent wizard. |
| `OpenCodeLogoIcon.tsx` | Adapter branding icon. |
| `PageSkeleton.tsx` | Loading skeletons. |
| `PageTabBar.tsx` | Detail page tab bar. |
| `PathInstructionsModal.tsx` | Path/instruction helper modal. |
| `PriorityIcon.tsx` | Priority visualization. |
| `ProjectProperties.tsx` | Project detail properties. |
| `PropertiesPanel.tsx` | Shared side properties panel. |
| `ScrollToBottom.tsx` | Auto-scroll helper. |
| `Sidebar.tsx` | Main sidebar shell. |
| `SidebarAgents.tsx` | Sidebar agents section. |
| `SidebarNavItem.tsx` | Sidebar nav link item. |
| `SidebarProjects.tsx` | Sidebar projects section. |
| `SidebarSection.tsx` | Sidebar section shell. |
| `StatusBadge.tsx` | Status badge. |
| `StatusIcon.tsx` | Status icon. |
| `ToastViewport.tsx` | Toast rendering surface. |
| `WorktreeBanner.tsx` | Worktree-mode runtime banner. |

Transcript-specific:

- `transcript/RunTranscriptView.tsx`: run transcript page/view
- `transcript/RunTranscriptView.test.tsx`: transcript rendering regression
- `transcript/useLiveRunTranscripts.ts`: live transcript subscription hook

Low-level UI primitives in `components/ui/`:

- `avatar.tsx`, `badge.tsx`, `breadcrumb.tsx`, `button.tsx`, `card.tsx`, `checkbox.tsx`, `collapsible.tsx`, `command.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `input.tsx`, `label.tsx`, `popover.tsx`, `scroll-area.tsx`, `select.tsx`, `separator.tsx`, `sheet.tsx`, `skeleton.tsx`, `tabs.tsx`, `textarea.tsx`, `tooltip.tsx`
- role: design-system primitives wrapping Radix/shadcn patterns

### 6.7 `ui/src/context/`

| File | Role |
|---|---|
| `BreadcrumbContext.tsx` | Breadcrumb state. |
| `CompanyContext.tsx` | Loaded companies, selected company, create/reload company. |
| `DialogContext.tsx` | Global dialog/open state. |
| `LiveUpdatesProvider.tsx` | WebSocket subscription, cache invalidation, toast generation from live events. |
| `PanelContext.tsx` | Side-panel state. |
| `SidebarContext.tsx` | Sidebar open/collapse state. |
| `ThemeContext.tsx` | Theme state. |
| `ToastContext.tsx` | Toast queue/state. |

### 6.8 `ui/src/fixtures/`

| File | Role |
|---|---|
| `runTranscriptFixtures.ts` | Transcript fixture data for UI/testing. |

### 6.9 `ui/src/hooks/`

| File | Role |
|---|---|
| `useAutosaveIndicator.ts` | Autosave UI feedback hook. |
| `useCompanyPageMemory.ts` | Persist per-company page memory/state. |
| `useCompanyPageMemory.test.ts` | Regression test for page memory behavior. |
| `useInboxBadge.ts` | Inbox badge query hook. |
| `useKeyboardShortcuts.ts` | Global hotkeys. |
| `useProjectOrder.ts` | Project ordering hook. |

### 6.10 `ui/src/lib/`

| File | Role |
|---|---|
| `assignees.ts` / `assignees.test.ts` | Assignee formatting/selection helpers. |
| `company-page-memory.ts` | Company page memory persistence. |
| `company-routes.ts` | Route prefixing/extraction by company issue prefix. |
| `company-selection.ts` / `company-selection.test.ts` | Company selection persistence logic. |
| `groupBy.ts` | Generic collection grouping. |
| `inbox.ts` / `inbox.test.ts` | Inbox tab logic. |
| `issueDetailBreadcrumb.ts` | Issue breadcrumb derivation. |
| `model-utils.ts` | Model/LLM label helpers. |
| `onboarding-goal.ts` / `onboarding-goal.test.ts` | Onboarding goal text helpers. |
| `project-order.ts` | Project sorting rules. |
| `queryKeys.ts` | React Query cache key registry. |
| `recent-assignees.ts` | Recent assignee memory. |
| `router.tsx` | Company-prefix-aware router wrappers over `react-router-dom`. |
| `status-colors.ts` | Status-to-color mapping. |
| `timeAgo.ts` | Relative time formatting. |
| `utils.ts` | Generic UI utilities. |
| `worktree-branding.ts` | Worktree branding helpers. |

### 6.11 `ui/src/pages/`

| File | Role |
|---|---|
| `Activity.tsx` | Activity stream page. |
| `AgentDetail.tsx` | Agent detail page, including run details/tabs. |
| `Agents.tsx` | Agent list page. |
| `ApprovalDetail.tsx` | Approval detail page. |
| `Approvals.tsx` | Approval list page. |
| `Auth.tsx` | Auth/login page. |
| `BoardClaim.tsx` | Board ownership claim page. |
| `Companies.tsx` | Company list/manage page. |
| `CompanySettings.tsx` | Company settings page. |
| `Costs.tsx` | Cost and budget page. |
| `Dashboard.tsx` | Main company dashboard. |
| `DesignGuide.tsx` | Internal design/UX guide page. |
| `GoalDetail.tsx` | Goal detail page. |
| `Goals.tsx` | Goal list page. |
| `Inbox.tsx` | Inbox/unread work page. |
| `InstanceSettings.tsx` | Instance-level settings/admin page. |
| `InviteLanding.tsx` | Invite landing/onboarding page. |
| `IssueDetail.tsx` | Issue detail page. |
| `Issues.tsx` | Issue list/board page. |
| `MyIssues.tsx` | Personal issue view. |
| `NewAgent.tsx` | Dedicated new-agent page. |
| `NotFound.tsx` | 404 view. |
| `Org.tsx` | Org-related page helper/older surface. |
| `OrgChart.tsx` | Org chart page. |
| `ProjectDetail.tsx` | Project detail page. |
| `Projects.tsx` | Project list page. |
| `RunTranscriptUxLab.tsx` | Transcript UX lab/testing page. |

## 7. CLI Analysis

### 7.1 `cli/` root

| Path | Role |
|---|---|
| `CHANGELOG.md` | CLI changelog. |
| `esbuild.config.mjs` | CLI bundling config. |
| `package.json` | Published CLI package metadata. |
| `tsconfig.json` | CLI TS config. |
| `vitest.config.ts` | CLI test config. |

### 7.2 `cli/src/`

| File/Folder | Role |
|---|---|
| `index.ts` | Commander CLI entrypoint; registers setup, doctor, run, heartbeat, auth bootstrap, client commands, worktree commands. |
| `adapters/` | CLI-side adapter stdout formatting modules. |
| `checks/` | Doctor checks for auth, config, DB, ports, logging, secrets, storage, LLMs. |
| `client/` | HTTP client/context for talking to Paperclip API. |
| `commands/` | CLI command implementations. |
| `config/` | Config/env/data-dir/home/hostname/store helpers. |
| `prompts/` | Interactive onboarding/config prompts. |
| `utils/` | CLI utility helpers (banner, net, paths). |
| `__tests__/` | CLI regression tests. |

### 7.3 `cli/src/adapters/`

- `index.ts`: adapter exports
- `registry.ts`: maps adapter types to CLI stream formatters
- `http/format-event.ts`, `http/index.ts`: HTTP adapter log formatting
- `process/format-event.ts`, `process/index.ts`: process adapter log formatting

### 7.4 `cli/src/checks/`

| File | Role |
|---|---|
| `agent-jwt-secret-check.ts` | Verifies JWT secret config for local agent auth. |
| `config-check.ts` | Config validity checks. |
| `database-check.ts` | Database availability/config checks. |
| `deployment-auth-check.ts` | Deployment mode/auth consistency checks. |
| `index.ts` | Doctor check registry. |
| `llm-check.ts` | LLM/provider config checks. |
| `log-check.ts` | Logging config checks. |
| `path-resolver.ts` | Doctor path resolution. |
| `port-check.ts` | Port availability checks. |
| `secrets-check.ts` | Secret config/provider checks. |
| `storage-check.ts` | Storage config checks. |

### 7.5 `cli/src/client/`

- `context.ts`: loads/saves CLI API context profiles
- `http.ts`: low-level HTTP client for control-plane commands

### 7.6 `cli/src/commands/`

Top-level commands:

| File | Role |
|---|---|
| `allowed-hostname.ts` | Add allowed hostname for authenticated/private mode. |
| `auth-bootstrap-ceo.ts` | Generate first admin bootstrap invite. |
| `configure.ts` | Interactive config update flow. |
| `db-backup.ts` | One-off backup command. |
| `doctor.ts` | Environment/config diagnostics. |
| `env.ts` | Print deployment env vars. |
| `heartbeat-run.ts` | Run one heartbeat from CLI and stream logs. |
| `onboard.ts` | First-run onboarding wizard. |
| `run.ts` | One-command onboard + doctor + start flow. |
| `worktree-lib.ts` | Worktree creation helpers. |
| `worktree.ts` | Worktree commands. |

Client control-plane commands in `commands/client/`:

- `activity.ts`, `agent.ts`, `approval.ts`, `common.ts`, `company.ts`, `context.ts`, `dashboard.ts`, `issue.ts`
- role: CLI wrappers over REST control-plane operations

### 7.7 `cli/src/config/`

| File | Role |
|---|---|
| `data-dir.ts` | Alternate data directory isolation. |
| `env.ts` | Loads repo-local/worktree `.paperclip/.env`. |
| `home.ts` | Home directory resolution. |
| `hostnames.ts` | Allowed hostname config handling. |
| `schema.ts` | CLI config schema. |
| `secrets-key.ts` | Secret key path/material helpers. |
| `store.ts` | Config store read/write helpers. |

### 7.8 `cli/src/prompts/`

- `database.ts`, `llm.ts`, `logging.ts`, `secrets.ts`, `server.ts`, `storage.ts`
- role: interactive sections used by onboarding/configure

### 7.9 `cli/src/utils/`

- `banner.ts`: CLI banners
- `net.ts`: networking helpers
- `path-resolver.ts`: path resolution helpers

### 7.10 `cli/src/__tests__/`

Tests cover env loading, allowed hostname behavior, company deletion toggle, context handling, doctor, data-dir resolution, and worktree logic.

## 8. Packages Analysis

### 8.1 `packages/adapter-utils/`

| File | Role |
|---|---|
| `package.json`, `tsconfig.json`, `CHANGELOG.md` | Package metadata/config. |
| `src/index.ts` | Export barrel for adapter contracts. |
| `src/log-redaction.ts` | Home-path and transcript redaction helpers. |
| `src/server-utils.ts` | Reusable server-side adapter helpers. |
| `src/types.ts` | Shared adapter contracts: execution context/result, env test contracts, session codec, models, runtime service reports. |

This package is the adapter protocol boundary across server/UI/CLI.

### 8.2 `packages/adapters/`

Adapter packages follow a consistent internal structure:

- root `package.json`, `tsconfig.json`, `CHANGELOG.md`
- `src/index.ts`: package-level metadata like adapter type, label, models, configuration doc
- `src/server/*`: execution and environment test implementation
- `src/ui/*`: UI config form/build helpers
- `src/cli/*`: CLI stdout event formatting

#### Common adapter files

| File pattern | Role |
|---|---|
| `src/index.ts` | Adapter metadata and configuration doc. |
| `src/server/execute.ts` | How the adapter is invoked from Paperclip. |
| `src/server/index.ts` | Server exports plus session codec where applicable. |
| `src/server/parse.ts` | Parse adapter stdout/structured events. |
| `src/server/test.ts` | Environment validation. |
| `src/ui/build-config.ts` | Build adapter config payload from UI form state. |
| `src/ui/index.ts` | UI adapter exports. |
| `src/ui/parse-stdout.ts` | UI log/transcript stdout parsing. |
| `src/cli/format-event.ts` | Pretty-print structured stdout events in CLI. |
| `src/cli/index.ts` | CLI exports. |

#### Package-specific notes

| Package | Specific role |
|---|---|
| `claude-local` | Local Claude Code integration. |
| `codex-local` | Local Codex integration; includes session codec and model defaults. |
| `cursor-local` | Local Cursor integration; includes shared stream/trust helpers. |
| `gemini-local` | Local Gemini integration; includes server utils. |
| `openclaw-gateway` | Remote gateway/OpenClaw integration; includes onboarding/test plan docs and gateway-specific shared stream helpers. |
| `opencode-local` | Local OpenCode integration; includes models tests and parser tests. |
| `pi-local` | Local PI adapter; similar to OpenCode structure. |

Additional package-specific files:

- `cursor-local/src/shared/stream.ts`, `cursor-local/src/shared/trust.ts`: shared Cursor-specific runtime helpers
- `openclaw-gateway/README.md`: package explanation
- `openclaw-gateway/doc/ONBOARDING_AND_TEST_PLAN.md`: gateway package onboarding/test notes
- `opencode-local/src/server/models.ts`, `models.test.ts`, `parse.test.ts`: model listing and parser tests
- `pi-local/src/server/models.ts`, `models.test.ts`, `parse.test.ts`: same pattern for PI adapter
- `codex-local/src/server/codex-home.ts`: Codex home resolution for skill injection/runtime
- `gemini-local/src/server/utils.ts`: Gemini-specific runtime helpers

### 8.3 `packages/db/`

Root files:

| File | Role |
|---|---|
| `CHANGELOG.md` | DB package changelog. |
| `drizzle.config.ts` | Drizzle generation config. |
| `package.json` | DB package scripts and exports. |
| `tsconfig.json` | TS config. |
| `vitest.config.ts` | Test config. |

`src/` runtime files:

| File | Role |
|---|---|
| `backup-lib.ts` | Backup/restore core library. |
| `backup.ts` | Backup command entrypoint. |
| `client.ts` | Postgres connection, migration inspection/apply, migration journal reconciliation, DB ensure/create. |
| `index.ts` | Package barrel. |
| `migrate.ts` | Migration CLI entrypoint. |
| `migration-runtime.ts` | Migration runtime helpers. |
| `migration-status.ts` | Migration status reporting. |
| `runtime-config.ts` | DB runtime config resolution. |
| `runtime-config.test.ts` | Runtime config tests. |
| `seed.ts` | DB seed script. |

`src/migrations/`

- `0000_...sql` through `0028_...sql`: sequential schema evolution history
- `meta/*_snapshot.json`, `_journal.json`: Drizzle migration metadata snapshots and journal

`src/schema/` tables:

| File | Table / role |
|---|---|
| `activity_log.ts` | Audit/event log. |
| `agents.ts` | Agents/employees. |
| `agent_api_keys.ts` | Hashed bearer keys for agents. |
| `agent_config_revisions.ts` | Revision history for agent configs. |
| `agent_runtime_state.ts` | Per-agent runtime/session state. |
| `agent_task_sessions.ts` | Task-scoped persistent adapter sessions. |
| `agent_wakeup_requests.ts` | Wakeup queue/coalescing state. |
| `approvals.ts` | Governance approvals. |
| `approval_comments.ts` | Approval discussion comments. |
| `assets.ts` | Object metadata. |
| `auth.ts` | Better Auth user/session/account tables exposed to app. |
| `companies.ts` | Company root entity; includes issue prefix/counter, budgets, brand color. |
| `company_memberships.ts` | Company principal membership. |
| `company_secrets.ts` | Secret identities/metadata. |
| `company_secret_versions.ts` | Secret version material metadata. |
| `cost_events.ts` | Token/cost events. |
| `documents.ts` | Editable documents. |
| `document_revisions.ts` | Append-only document history. |
| `goals.ts` | Goal hierarchy. |
| `heartbeat_runs.ts` | Heartbeat run records. |
| `heartbeat_run_events.ts` | Live run event stream persistence. |
| `index.ts` | Schema export barrel. |
| `instance_user_roles.ts` | Instance-wide admin roles. |
| `invites.ts` | Invite tokens for bootstrap/company join. |
| `issues.ts` | Core task entity with checkout/execution fields. |
| `issue_approvals.ts` | Issue-to-approval links. |
| `issue_attachments.ts` | Issue/comment to asset links. |
| `issue_comments.ts` | Issue conversation. |
| `issue_documents.ts` | Stable named document links on issues. |
| `issue_labels.ts` | Issue-label join table. |
| `issue_read_states.ts` | Per-user read tracking for inbox/unread. |
| `join_requests.ts` | Invite acceptance requests awaiting approval. |
| `labels.ts` | Company labels. |
| `principal_permission_grants.ts` | Fine-grained permission grants. |
| `projects.ts` | Projects. |
| `project_goals.ts` | Project-goal junction. |
| `project_workspaces.ts` | Repo/workspace metadata per project. |
| `workspace_runtime_services.ts` | Runtime services attached to project/workspace/run/agent scopes. |

Important implemented reality vs pure V1 spec:

- schema has more than the minimal V1 contract
- there is already support for memberships, invites, project workspaces, agent task sessions, runtime services, read states, labels, and config revisions

### 8.4 `packages/shared/`

Root files:

| File | Role |
|---|---|
| `CHANGELOG.md` | Shared package changelog. |
| `package.json` | Shared package metadata. |
| `tsconfig.json` | TS config. |

`src/` top-level:

| File | Role |
|---|---|
| `agent-url-key.ts` | Agent URL key normalization/derivation. |
| `api.ts` | Shared API path constants. |
| `config-schema.ts` | Config schemas/types shared across CLI/server. |
| `constants.ts` | Canonical enum-like constants and derived TS types. |
| `index.ts` | Main shared export barrel. |
| `project-mentions.ts` | Mention/link parsing for projects in text. |
| `project-url-key.ts` | Project URL key normalization/derivation. |

`src/types/`

- `access.ts`, `activity.ts`, `agent.ts`, `approval.ts`, `asset.ts`, `company-portability.ts`, `company.ts`, `cost.ts`, `dashboard.ts`, `goal.ts`, `heartbeat.ts`, `issue.ts`, `live.ts`, `project.ts`, `secrets.ts`, `sidebar-badges.ts`, `workspace-runtime.ts`
- role: canonical API/domain types consumed by UI and server

`src/validators/`

- `access.ts`, `agent.ts`, `approval.ts`, `asset.ts`, `company-portability.ts`, `company.ts`, `cost.ts`, `goal.ts`, `issue.ts`, `project.ts`, `secret.ts`, `index.ts`
- role: Zod validation contracts shared by routes, CLI, and UI form logic

## 9. Docs, Scripts, CI, And Support Folders

### 9.1 `doc/` internal docs

Core docs:

| File | Role |
|---|---|
| `CLI.md` | CLI operator documentation. |
| `CLIPHUB.md` | Marketplace/template vision notes. |
| `DATABASE.md` | DB modes and operations. |
| `DEPLOYMENT-MODES.md` | Canonical auth/deployment mode model. |
| `DEVELOPING.md` | Local dev guide. |
| `DOCKER.md` | Docker setup doc. |
| `GOAL.md` | Company/product ambition. |
| `OPENCLAW_ONBOARDING.md` | OpenClaw onboarding guidance. |
| `PRODUCT.md` | Product definition. |
| `PUBLISHING.md` | Publishing/package guidance. |
| `README-draft.md` | Draft readme material. |
| `RELEASING.md` | Release process doc. |
| `SPEC-implementation.md` | Concrete V1 implementation contract. |
| `SPEC.md` | Long-horizon spec. |
| `TASKS-mcp.md` | Task model for MCP contexts. |
| `TASKS.md` | Aspirational task system model. |

Other subfolders:

- `assets/`: README/docs branding images and logos
- `experimental/issue-worktree-support.md`: exploratory design note
- `plans/`: dated implementation plans; useful to understand why certain subsystems exist
- `plugins/`: plugin system thinking and spec
- `spec/`: focused subsystem specs (`agent-runs.md`, `agents-runtime.md`, `ui.md`)

### 9.2 `docs/` public docs site

| Area | Role |
|---|---|
| `start/` | Intro docs: what is Paperclip, quickstart, architecture, core concepts. |
| `api/` | Public API docs. |
| `cli/` | Public CLI docs. |
| `deploy/` | Deployment docs. |
| `guides/agent-developer/` | How agents interact with Paperclip. |
| `guides/board-operator/` | How humans use Paperclip as board operator. |
| `adapters/` | Adapter-specific docs and adapter creation guide. |
| `images/` | Docs site logos. |
| `plans/` | Public-facing plan docs. |
| `specs/` | Public-facing specs and plans. |
| `docs.json` | Docs site config. |
| `favicon.svg` | Docs site favicon. |

### 9.3 `.github/workflows/`

| Workflow | Role |
|---|---|
| `e2e.yml` | Browser/e2e automation. |
| `pr-policy.yml` | PR policy checks. |
| `pr-verify.yml` | PR verification pipeline. |
| `refresh-lockfile.yml` | Lockfile regeneration automation. |
| `release.yml` | Release pipeline. |

### 9.4 `.agents/skills/`

| Skill | Role |
|---|---|
| `create-agent-adapter` | Internal guidance for adding adapters. |
| `pr-report` | Internal PR analysis/reporting workflow. |
| `release` | Internal release workflow. |
| `release-changelog` | Internal changelog generation workflow. |

### 9.5 `skills/`

These are skills distributed to/used by agents at runtime or onboarding:

- `paperclip/`
- `paperclip-create-agent/`
- `para-memory-files/`

Each contains `SKILL.md` and, where needed, reference docs.

### 9.6 `scripts/`

| File | Role |
|---|---|
| `backup-db.sh` | DB backup shell wrapper. |
| `build-npm.sh` | Build/publish packaging helper. |
| `check-forbidden-tokens.mjs` | Token policy scanner. |
| `clean-onboard-git.sh` | Clean onboarding env helper. |
| `clean-onboard-npm.sh` | Clean npm onboarding helper. |
| `clean-onboard-ref.sh` | Clean onboarding reference helper. |
| `create-github-release.sh` | GitHub release automation. |
| `dev-runner.mjs` | Root dev orchestration script. |
| `docker-onboard-smoke.sh` | Docker onboarding smoke test. |
| `generate-npm-package-json.mjs` | NPM package manifest generation helper. |
| `migrate-inline-env-secrets.ts` | Inline secret migration tool. |
| `prepare-server-ui-dist.sh` | Copies/prepares built UI for server package publishing. |
| `provision-worktree.sh` | Worktree provisioning helper. |
| `release-lib.sh` | Shared release helpers. |
| `release-preflight.sh` | Release preflight checks. |
| `release-start.sh` | Release kickoff script. |
| `release.sh` | Main release automation. |
| `rollback-latest.sh` | Release rollback helper. |

`scripts/smoke/`

- `openclaw-docker-ui.sh`
- `openclaw-gateway-e2e.sh`
- `openclaw-join.sh`
- `openclaw-sse-standalone.sh`

Role: end-to-end smoke and OpenClaw integration verification.

### 9.7 `tests/`

| File | Role |
|---|---|
| `e2e/onboarding.spec.ts` | Browser onboarding flow. |
| `e2e/playwright.config.ts` | Playwright config. |

### 9.8 `docker/`

- `openclaw-smoke/Dockerfile`: OpenClaw smoke environment
- `openclaw-smoke/server.mjs`: smoke support server

### 9.9 `releases/`

- `v0.2.7.md`, `v0.3.0.md`: human release notes
- `.gitkeep`: folder retention

### 9.10 `report/`

- existing report `2026-03-13-08-46-token-optimization-implementation.md`
- this report adds repo-architecture analysis

## 10. Communication Paths Between Modules

### 10.1 Board UI -> Server

Path:

1. `ui/src/api/client.ts` issues fetch requests to `/api/...`
2. Feature-specific API files shape the calls
3. `server/src/app.ts` sends requests through:
   - HTTP logger
   - private hostname guard
   - actor middleware
   - board mutation guard
4. route file validates request and authorizes actor
5. service performs DB/storage/orchestration work
6. result returns as JSON
7. activity/live events may also be published
8. `LiveUpdatesProvider` invalidates React Query caches or shows toasts

This is a clean separation: UI has no direct DB knowledge.

### 10.2 Agent -> Server

Agent access is bearer-key or local JWT based.

Path:

1. agent sends bearer token and often `x-paperclip-run-id`
2. `middleware/auth.ts` resolves actor as agent
3. route checks company access and self-ownership rules
4. services enforce issue checkout ownership, session ownership, and company boundaries
5. comments, cost events, status updates, and task interactions are persisted
6. activity is logged and live events can notify board UI

### 10.3 Server -> Adapter

Path:

1. `heartbeat.ts` picks queued run
2. it resolves adapter via `server/src/adapters/registry.ts`
3. it resolves session state, workspace, secrets, runtime services, and context snapshot
4. adapter `execute()` is called
5. stdout/stderr are parsed into run events/logs/transcripts
6. result/session params/usage/runtime service reports are persisted
7. issue execution locks and wakeup queues are updated

### 10.4 Shared package -> all clients

`packages/shared` prevents contract drift:

- constants keep status enums aligned
- validators keep route bodies aligned
- types keep UI and server payloads aligned
- API path constants keep route naming aligned

### 10.5 DB package -> server/cli

`packages/db` centralizes:

- schema table definitions
- migration application and inspection
- embedded Postgres helpers
- backup/restore helpers

This lets server and CLI share the same DB runtime assumptions.

## 11. End-to-End Data Flows

### 11.1 Startup flow

1. `server/src/index.ts` loads config
2. selects DB mode:
   - external Postgres if configured
   - embedded Postgres otherwise
3. ensures DB exists and migrations are current
4. initializes auth mode:
   - `local_trusted`: creates local board principal
   - `authenticated`: configures Better Auth and claim challenge
5. creates storage service
6. creates Express app
7. starts WebSocket server
8. reconciles runtime services from previous process
9. starts heartbeat timer loop
10. optionally starts automatic DB backups
11. serves UI or API-only mode

### 11.2 Company selection flow

1. UI loads companies through `CompanyContext`
2. selected company ID persists in localStorage
3. router applies company issue prefix to URLs
4. all page-level queries use selected company ID
5. live event socket subscribes to `/api/companies/:companyId/events/ws`

Note: the UI is company-aware at route level, not just in component state.

### 11.3 Issue/task flow

1. Board or agent creates issue
2. `issueService` ensures company scoping and assignment validity
3. issue gets company-specific human identifier via company prefix + counter
4. comments update `updatedAt` and unread context
5. checkout stores assignee and checkout run ownership
6. heartbeat execution may link `executionRunId` on issue
7. documents/attachments/comments accumulate as work product
8. activity log records each change
9. live events refresh board caches

### 11.4 Atomic checkout flow

1. client hits `POST /issues/:id/checkout`
2. actor is validated
3. service performs guarded update
4. checkout run ownership is stored for agent-run consistency
5. activity event `issue.checked_out` is logged
6. optional heartbeat wakeup is issued for assignee

This is one of the repo's most important orchestration invariants.

### 11.5 Heartbeat/run flow

1. wakeup is queued manually, by assignment, by timer, or by automation
2. `heartbeat.ts` coalesces duplicate/same-scope wakeups where possible
3. run row is created in `heartbeat_runs`
4. agent status is updated
5. workspace strategy is resolved:
   - project primary
   - git worktree
   - agent home fallback
6. runtime services are optionally provisioned
7. adapter executes
8. logs/events/usage/session/runtime service reports are captured
9. result updates run state and may release or promote deferred work
10. live events notify board UI

### 11.6 Invite/join flow

1. board creates invite
2. human or agent accepts invite via tokenized endpoint
3. join request is created as pending approval
4. board approves or rejects
5. approval path:
   - human: membership/grants created
   - agent: agent row created, membership/grants created, optional claim secret returned
6. agent can claim initial API key once through claim-secret endpoint

This is more advanced than the minimal V1 spec and is already a meaningful onboarding subsystem.

### 11.7 Cost flow

1. agent or board posts cost event
2. service validates company/agent linkage
3. event is inserted into `cost_events`
4. agent and company spend counters are incremented
5. if agent budget exceeded, agent status auto-pauses
6. dashboard and cost pages aggregate rollups from DB

### 11.8 Live updates flow

1. services publish company-scoped event through `live-events.ts`
2. `live-events-ws.ts` broadcasts to subscribed company clients
3. `ui/src/context/LiveUpdatesProvider.tsx` parses event
4. relevant React Query keys are invalidated
5. some event types produce user toasts

This is primarily a cache invalidation + notification system, not a full CQRS/event-sourced front-end.

### 11.9 Documents and attachments flow

1. issue documents are stored as `documents` + `document_revisions`
2. issue attachments upload bytes to storage provider
3. metadata is stored in `assets` and linked through `issue_attachments`
4. issue detail surfaces both documents and attachments

This is Paperclip's current "output-first" implementation path.

## 12. Current Product Maturity: What Is Implemented Strongly

Strongly implemented today:

- company-scoped data model
- embedded-Postgres local-first runtime
- session auth for authenticated mode and implicit board auth for local mode
- agent auth via API keys/JWT
- issue lifecycle with comments, documents, attachments, labels, unread state
- heartbeat orchestration with queueing, coalescing, session persistence, logs, runtime services
- adapter registry across server/UI/CLI
- company import/export portability system
- invite/join/bootstrap onboarding system
- cost tracking and agent auto-pause on over-budget
- live updates over WebSocket
- CLI onboarding/doctor/worktree support

## 13. Real Complexity Hotspots

If you want to adapt Paperclip safely, these are the files that matter most:

| File | Why it matters |
|---|---|
| `server/src/services/heartbeat.ts` | The orchestration core. It decides when an agent runs, how context is assembled, how logs/events/session/runtime services are persisted, and how wakeups are coalesced. |
| `server/src/services/issues.ts` | The true task engine. Checkout invariants, assignment, comments, labels, attachments, read-state, and many user-visible task behaviors converge here. |
| `server/src/routes/access.ts` | The most complex access/onboarding surface. Invites, join requests, grants, memberships, instance admin behavior, and bootstrap claims meet here. |
| `server/src/services/company-portability.ts` | Full-company export/import logic. Important if you want backups, workspace mobility, template companies, or hosted multi-tenant portability. |
| `server/src/services/workspace-runtime.ts` | Git worktree realization and runtime service lifecycle. Important if your adaptation needs local repos, dev environments, sandboxes, or should explicitly avoid them. |

Why these are hotspots:

- they encode product identity, not just plumbing
- they combine DB, auth, runtime, and user-facing behavior
- they are the most likely places where a customization can create regressions if changed casually

## 14. Where The Current Codebase Already Goes Beyond A Narrow V1

The implementation is not just the bare V1 board/task loop from the spec. It already includes broader platform behavior:

- labels and issue labeling flows
- unread state and inbox/read-tracking
- issue documents plus revision history
- attachment/assets storage pipeline
- project workspaces and execution workspace policy
- runtime service provisioning attached to workspaces/runs
- invite and join-request approval system
- OpenClaw gateway integration
- instance admin and membership/grant model
- worktree-local instance support and branding
- company portability import/export
- adapter model discovery, environment testing, and richer adapter contracts

This matters for adaptation because you first need to decide whether you want:

- a thinner V1-focused product
- the current broader control-plane product
- or a fork that keeps the data model but removes local-runtime/worktree complexity

## 15. What Is Still Needed Before You Start Customizing

Before editing code, you should lock down a target operating model.

### 15.1 Product decisions you should make first

1. Decide who your "board" is.
   Is it only you, a small internal team, or multiple organizations/tenants?
2. Decide which agent runtimes you actually need.
   If you only want Codex or Claude local, remove or de-prioritize other adapters early.
3. Decide whether project workspaces and git worktrees are part of your product.
   If not, this is one of the first complexity cuts to make.
4. Decide whether human onboarding/invites/join approvals are needed.
   If not, you can simplify a large portion of `access.ts` and related schema.
5. Decide whether you want Paperclip as:
   - a personal AI operating system
   - an internal agency/company board
   - a hosted multi-company SaaS

### 15.2 Engineering discipline you will need

- keep `packages/shared`, `packages/db`, `server`, and `ui` synchronized on every contract change
- preserve company scoping across all mutations unless you intentionally redesign tenancy
- preserve atomic checkout semantics unless you intentionally redesign task ownership
- preserve approval-gate and budget-stop behavior unless you intentionally change governance
- keep activity logging for all important mutations, otherwise the product loses observability

### 15.3 The cleanest adaptation path

Recommended order:

1. Read and mark the parts of `packages/shared` you want to keep unchanged.
2. Reduce the data model in `packages/db` only after deciding product scope.
3. Study `heartbeat.ts`, `issues.ts`, and `access.ts` before changing UI behavior.
4. Remove or simplify adapters/workspace-runtime paths only after deciding your runtime strategy.
5. Customize the UI after the domain model and runtime model are stable.

### 15.4 Gaps you may still want to address in your own fork

- tighter separation of "core V1" vs "extended platform" features
- more modularization of the largest route/service files
- a clearer feature-flag or deployment-profile strategy
- more explicit docs for which subsystems are optional vs foundational
- additional tests around any custom business rules you introduce

## 16. Adaptation Summary

Paperclip is already a substantial orchestration system, not a toy CRUD app. Its strongest qualities are:

- a clear company-scoped mental model
- strong contract discipline through `packages/shared`
- a serious orchestration core in `server`
- local-first developer experience with embedded Postgres and local adapters
- persistent governance primitives: approvals, activity, costs, sessions, and work product

Its main risks are:

- large orchestration files that concentrate too much product behavior
- implementation breadth that already exceeds the minimal V1 contract
- possible spec drift between long-horizon docs and current code reality

My recommendation for your adaptation is:

1. keep the core control-plane model
2. decide early which advanced subsystems you do not need
3. simplify the runtime/onboarding surface before redesigning the UI
4. only then start product-specific changes for your workflows

If you follow that order, Paperclip is a strong base for a customized AI-agent company platform.

## 17. Current Product Maturity: What Is Partial Or Uneven

These areas exist, but are not fully "done" from a long-term product perspective:

- permissions/RBAC
  The repo now has memberships and grants, but the broader product still behaves like a single-board operator system with selective extra controls.
- dashboarding/observability
  There is activity logging and live updates, but not a large observability stack or strong analytics layer.
- workspace/runtime services
  Powerful and useful, but operationally complex; likely still hardening.
- public documentation alignment
  Docs are rich, but product scope has expanded quickly and some docs are aspirational or ahead/behind code.
- portability/template productization
  Import/export exists, but "ClipHub/ClipMart" style full packaged companies remain future-facing.

## 18. What Still Appears Missing Relative To The Full Vision

### 18.1 Missing from long-horizon vision

- plugin framework as a finished extension system
- public marketplace/template ecosystem
- knowledge base subsystem as first-class product area
- richer multi-user governance and full enterprise-grade RBAC
- horizontally scalable background worker/queue architecture
- richer team-specific workflow engine from `doc/TASKS.md`

### 18.2 Specifically important gap: `doc/TASKS.md` vs actual code

`doc/TASKS.md` describes a more ambitious task model with:

- teams
- workflow states as per-team configurable entities
- milestones
- initiatives
- richer issue relations/dependencies

The current implementation still centers on:

- fixed issue statuses
- company/project/goal/issue hierarchy
- labels and comments
- no implemented teams/workflow-state entity model

So if your customization depends on Jira/Linear-like workflow customizability, the current codebase is not there yet.

### 18.3 Budget layering is narrower than the vision

Implemented well:

- agent monthly spend
- company monthly spend
- agent auto-pause on over-budget

Less clearly implemented end-to-end:

- stronger company-wide hard-stop orchestration
- project budget controls as first-class policy
- richer cost attribution/finance reporting beyond token/model spend

### 18.4 Operational scale assumptions

Current architecture assumes:

- one server process can own scheduler + runtime state
- in-memory event emitter is sufficient
- runtime process tracking is local to that server

That is appropriate for local-first V1, but it is not the same as a cloud-scale distributed control plane yet.

## 19. Recommended Mental Model For Adapting This Repo

If you want to adapt Paperclip to your own needs, the safest mental model is:

- `packages/shared` defines the public contract
- `packages/db` defines the persisted truth
- `server/services/*` defines actual domain behavior
- `server/routes/*` only exposes behavior
- `ui/*` mirrors server concepts and should not invent new business rules
- `cli/*` is mostly operator ergonomics over the same control plane

So when changing behavior, always ask:

1. Is this a schema change?
2. Is this an API contract change?
3. Is this a service/domain rule change?
4. Does the UI or CLI assume the old shape?
5. Does an adapter/session/runtime subsystem also need to change?

## 20. Best Candidate Customization Areas

If the goal is "adapt to my own needs" rather than "fork the whole platform", the highest-leverage customization points are:

- agent role taxonomy and permissions
- adapter defaults and adapter availability
- onboarding flow and company templates
- issue/document workflow
- approval types and governance policies
- cost/budget policies
- project workspace and runtime service conventions
- invite/join workflow if you want external collaborators or external agent fleets

## 21. High-Risk Customization Areas

These subsystems are tightly coupled and should be changed carefully:

- heartbeat orchestration
- issue checkout/run ownership logic
- session persistence for local coding adapters
- runtime workspace/worktree provisioning
- auth mode transitions (`local_trusted` vs `authenticated`)
- company import/export format
- secret storage/redaction

## 22. Bottom-Line Assessment

Paperclip is already a serious orchestration platform, not a prototype. The codebase is centered around a strong invariant set:

- everything important is company-scoped
- work is issue-centric
- agent execution is heartbeat-driven
- logs, comments, costs, and approvals are first-class
- the board keeps override authority

The repo is best understood as:

- a V1 control plane core that is genuinely implemented
- plus a fast-growing shell of onboarding/runtime/workspace/invite features that make it practical
- plus a larger long-horizon product vision that is not fully landed yet

For a custom fork, the most productive next step is not to start changing code immediately, but to decide which of these three layers you want to preserve:

1. control-plane core
2. local-first operator ergonomics
3. long-horizon ambitious product surface

If you try to preserve all three while also simplifying the system, you'll fight the repo. If you choose explicitly, the architecture is modular enough to support a focused adaptation.
