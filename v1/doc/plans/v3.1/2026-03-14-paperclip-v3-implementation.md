# Paperclip V3 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a usable V3.0 vertical slice of Paperclip around a `Leader` that can classify input, answer directly, delegate to one specialist path, and attach the result to durable work.

**Architecture:** Reuse the existing monorepo and orchestration substrate, but move the implementation order to `Leader-first`. Start with one runtime path, one chat surface, one delegation path, and minimal durable objects. Avoid broad horizontal subsystems until the first daily-use loop works.

**Tech Stack:** Node.js, TypeScript, Express, React, React Query, Drizzle ORM, PostgreSQL/PGlite or existing local DB setup, existing local adapters, WebSocket live events, Vitest, Playwright.

---

## Planning Notes

- This plan intentionally prioritizes `Leader usefulness` over schema breadth.
- Build the smallest loop that can be used daily.
- Treat `usage burn` across OAuth-authenticated runtimes as a first-class constraint.
- Keep `Leader` for ambiguity, specialists for execution, and UI for deterministic actions.
- Every implementation task must update `doc/plans/2026-03-14-paperclip-v3-tracker.md`.

### Task 1: Finalize the Leader-centric contracts before code

**Files:**
- Modify: `doc/plans/2026-03-14-paperclip-v3-design.md`
- Modify: `doc/plans/2026-03-14-paperclip-v3-leader-context.md`
- Create: `doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md`
- Create: `doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md`
- Create: `doc/plans/2026-03-14-paperclip-v3-specialist-contract.md`
- Modify: `doc/plans/2026-03-14-paperclip-v3-golden-paths.md`
- Modify: `doc/SPEC-implementation.md`
- Modify: `AGENTS.md`
- Modify: `CLAUDE.md`

**Step 1: Write the missing contract details**

Define explicitly:

- the three interaction modes
- `Leader` context tiers
- `assembleLeaderContext()` contract
- `Leader` structured output schema
- specialist input/output contract
- usage-burn-aware rules
- `Leader Decision Log` expectations

**Step 2: Verify doc references**

Run: `rg -n "leader-output-schema|context-assembly|specialist-contract|Decision Log|interaction modes|context tiers" doc AGENTS.md CLAUDE.md`

Expected: the new concepts are referenced from the core design docs and agent instruction files.

**Step 3: Commit**

```bash
git add doc/plans/2026-03-14-paperclip-v3-design.md doc/plans/2026-03-14-paperclip-v3-leader-context.md doc/plans/2026-03-14-paperclip-v3-leader-context-assembly.md doc/plans/2026-03-14-paperclip-v3-leader-output-schema.md doc/plans/2026-03-14-paperclip-v3-specialist-contract.md doc/plans/2026-03-14-paperclip-v3-golden-paths.md doc/SPEC-implementation.md AGENTS.md CLAUDE.md
git commit -m "docs: make v3 leader-centric and executable"
```

### Task 2: Implement the Leader schema and parser in shared code

**Files:**
- Create: `packages/shared/src/types/leader-output.ts`
- Create: `packages/shared/src/validators/leader-output.ts`
- Modify: `packages/shared/src/types/index.ts`
- Modify: `packages/shared/src/validators/index.ts`
- Create: `packages/shared/src/__tests__/leader-output.test.ts`

**Step 1: Write the failing test**

```ts
it("accepts valid leader output for delegate action", () => {
  // validate correct JSON shape
});

it("rejects leader output with mismatched effects", () => {
  // action says delegate but effects contain task only
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/shared test -- leader-output.test.ts`

Expected: FAIL because the type and validator do not exist.

**Step 3: Write minimal implementation**

Implement:

- strict TypeScript type
- strict validator
- allowed V3.0 action enum
- validation helpers for safe fallback behavior

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/shared test -- leader-output.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add packages/shared/src/types/leader-output.ts packages/shared/src/validators/leader-output.ts packages/shared/src/types/index.ts packages/shared/src/validators/index.ts packages/shared/src/__tests__/leader-output.test.ts
git commit -m "feat: add leader output schema contract"
```

### Task 3: Add a minimal Leader endpoint and eval fixture set

**Files:**
- Create: `server/src/services/leader.ts`
- Create: `server/src/services/leader-context.ts`
- Create: `server/src/routes/leader.ts`
- Modify: `server/src/routes/index.ts`
- Create: `server/src/__tests__/leader.test.ts`
- Create: `server/src/__tests__/fixtures/leader-evals.json`

**Step 1: Write the failing tests**

```ts
it("returns direct_answer for a simple question", async () => {
  // assert action type and safe response
});

it("returns delegate for research-like requests", async () => {
  // assert action type and delegation effect
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- leader.test.ts`

Expected: FAIL because the Leader service and route do not exist.

**Step 3: Write minimal implementation**

Implement:

- one `Leader` endpoint that accepts user input
- one `Leader` service that returns validated structured output
- one explicit `assembleLeaderContext()` path that follows the context-assembly contract
- one real eval fixture set for expected actions on representative inputs, not just a couple of happy-path tests

Do not add broad project/memory persistence yet.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- leader.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/leader.ts server/src/services/leader-context.ts server/src/routes/leader.ts server/src/routes/index.ts server/src/__tests__/leader.test.ts server/src/__tests__/fixtures/leader-evals.json
git commit -m "feat: add minimal leader service and evals"
```

### Task 4: Wire one primary runtime path for the Leader

**Files:**
- Modify: the existing preferred adapter integration path for the chosen runtime
- Modify: `server/src/services/leader.ts`
- Create: `server/src/services/leader-runtime.ts`
- Create: `server/src/__tests__/leader-runtime.test.ts`

**Step 1: Write the failing test**

```ts
it("calls the configured primary runtime and returns validated leader output", async () => {
  // mock runtime response
  // assert validation and fallback behavior
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- leader-runtime.test.ts`

Expected: FAIL because no runtime bridge exists.

**Step 3: Write minimal implementation**

Implement:

- one primary runtime path only
- validation before effects are applied
- fallback for invalid output
- instrumentation for latency and usage-burn visibility

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- leader-runtime.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/leader.ts server/src/services/leader-runtime.ts server/src/__tests__/leader-runtime.test.ts
git commit -m "feat: wire primary leader runtime path"
```

### Task 5: Build the minimal chat UI around the Leader

**Files:**
- Create: `ui/src/pages/Chat.tsx`
- Create: `ui/src/components/LeaderThread.tsx`
- Create: `ui/src/components/LeaderDecisionLog.tsx`
- Create: `ui/src/api/leader.ts`
- Modify: `ui/src/App.tsx`
- Create: `ui/src/components/LeaderThread.test.tsx`

**Step 1: Write the failing UI test**

```tsx
it("sends a message to the Leader and renders both response and decision log entry", async () => {
  // assert message flow and action visibility
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/ui test -- LeaderThread.test.tsx`

Expected: FAIL because the chat UI and decision log do not exist.

**Step 3: Write minimal implementation**

Implement:

- one Leader chat thread
- visible `Leader Decision Log`
- no specialist split-screen yet
- no heavy shell work yet

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/ui test -- LeaderThread.test.tsx`

Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/pages/Chat.tsx ui/src/components/LeaderThread.tsx ui/src/components/LeaderDecisionLog.tsx ui/src/api/leader.ts ui/src/App.tsx ui/src/components/LeaderThread.test.tsx
git commit -m "feat: add leader chat and decision log"
```

### Task 6: Add one real specialist delegation path and artifact return

**Files:**
- Create: `server/src/services/delegations.ts`
- Modify: `server/src/services/leader.ts`
- Modify: `server/src/services/documents.ts`
- Create: `server/src/__tests__/delegations.test.ts`

**Step 1: Write the failing test**

```ts
it("delegates a research-style request and returns a synthesized artifact result", async () => {
  // assert specialist execution path
  // assert artifact-like result is returned to leader thread
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- delegations.test.ts`

Expected: FAIL because the delegation flow does not exist.

**Step 3: Write minimal implementation**

Implement:

- one specialist delegation path
- compact delegation context package
- specialist input/output handling that follows the specialist contract
- artifact-style return payload
- `Leader` synthesis over the specialist result

Keep delegation internal first. Do not overbuild the data model yet.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- delegations.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/delegations.ts server/src/services/leader.ts server/src/services/documents.ts server/src/__tests__/delegations.test.ts
git commit -m "feat: add specialist delegation and artifact return"
```

### Task 7: Add minimal durable project and task persistence

**Files:**
- Create: `server/src/services/v3-projects.ts`
- Create: `server/src/routes/v3-projects.ts`
- Modify: existing project/task compatibility layer where needed
- Create: `server/src/__tests__/v3-projects.test.ts`

**Step 1: Write the failing test**

```ts
it("creates or updates project-scoped task state from leader actions", async () => {
  // assert create_or_update_task effects persist
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- v3-projects.test.ts`

Expected: FAIL because the V3 project/task layer does not exist.

**Step 3: Write minimal implementation**

Implement:

- minimal project/task persistence
- project-linked artifact visibility
- V3 naming over existing compatibility substrate where possible

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- v3-projects.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/v3-projects.ts server/src/routes/v3-projects.ts server/src/__tests__/v3-projects.test.ts
git commit -m "feat: add minimal project and task persistence"
```

### Task 8: Add direct specialist chat as a manual override

**Files:**
- Create: `server/src/services/agent-chats.ts`
- Create: `server/src/routes/agent-chats.ts`
- Modify: `server/src/routes/index.ts`
- Create: `ui/src/components/SpecialistThread.tsx`
- Create: `ui/src/api/agentChats.ts`
- Create: `server/src/__tests__/agent-chats.test.ts`

**Step 1: Write the failing test**

```ts
it("creates a direct specialist chat and allows later promotion into project work", async () => {
  // assert direct path exists without real-time leader mediation
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- agent-chats.test.ts`

Expected: FAIL because the direct specialist path does not exist.

**Step 3: Write minimal implementation**

Implement:

- direct specialist chat
- message promotion into task or artifact
- optional summary visibility back to the `Leader`

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- agent-chats.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/agent-chats.ts server/src/routes/agent-chats.ts server/src/routes/index.ts ui/src/components/SpecialistThread.tsx ui/src/api/agentChats.ts server/src/__tests__/agent-chats.test.ts
git commit -m "feat: add direct specialist override path"
```

### Task 9: Add minimal memory retrieval and promotion

**Files:**
- Create: `server/src/services/brain.ts`
- Create: `server/src/routes/brain.ts`
- Create: `ui/src/components/RelevantMemoryPanel.tsx`
- Create: `ui/src/api/brain.ts`
- Create: `server/src/__tests__/brain.test.ts`

**Step 1: Write the failing test**

```ts
it("stores minimal reusable memory and retrieves it for related leader interactions", async () => {
  // assert save_memory action persists
  // assert later retrieval returns relevant memory
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/server test -- brain.test.ts`

Expected: FAIL because the minimal memory layer does not exist.

**Step 3: Write minimal implementation**

Implement:

- simple memory save path
- simple retrieval for related work
- no broad standalone Brain app yet

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/server test -- brain.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add server/src/services/brain.ts server/src/routes/brain.ts ui/src/components/RelevantMemoryPanel.tsx ui/src/api/brain.ts server/src/__tests__/brain.test.ts
git commit -m "feat: add minimal reusable memory layer"
```

### Task 10: Build the Home and Projects shell from real data

**Files:**
- Modify: `ui/src/App.tsx`
- Modify: `ui/src/components/Layout.tsx`
- Modify: `ui/src/components/Sidebar.tsx`
- Create: `ui/src/pages/Home.tsx`
- Create: `ui/src/pages/Projects.tsx`
- Create: `ui/src/components/TodayPanel.tsx`
- Create: `ui/src/components/ActiveProjectList.tsx`
- Create: `ui/src/components/RecentArtifactsPanel.tsx`
- Create: `ui/src/components/Sidebar.test.tsx`

**Step 1: Write the failing UI test**

```tsx
it("renders Home, Projects, and Chat as the primary shell", () => {
  // assert V3 primary navigation only
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @paperclipai/ui test -- Sidebar.test.tsx`

Expected: FAIL because the shell still reflects older product structure.

**Step 3: Write minimal implementation**

Implement:

- primary nav for Home, Projects, Chat
- Home panels fed by real project/chat/artifact data
- Projects list and project detail entry

Use `doc/DESIGN_SYSTEM.md` as the UI contract.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @paperclipai/ui test -- Sidebar.test.tsx`

Expected: PASS

**Step 5: Commit**

```bash
git add ui/src/App.tsx ui/src/components/Layout.tsx ui/src/components/Sidebar.tsx ui/src/pages/Home.tsx ui/src/pages/Projects.tsx ui/src/components/TodayPanel.tsx ui/src/components/ActiveProjectList.tsx ui/src/components/RecentArtifactsPanel.tsx ui/src/components/Sidebar.test.tsx
git commit -m "feat: build home and projects shell from live data"
```

### Task 11: Verify the first real loop end-to-end

**Files:**
- Create: `tests/e2e/v3-golden-path-1.spec.ts`
- Create: `tests/e2e/v3-golden-path-2.spec.ts`
- Create: `tests/e2e/v3-golden-path-3.spec.ts`
- Modify: test support files as needed

**Step 1: Write failing e2e tests**

Write one spec for each documented golden path:

- capture -> Leader decision -> direct answer or delegation -> artifact
- morning check-in -> see active work -> continue
- direct specialist chat -> promote into project or memory

**Step 2: Run tests to verify they fail**

Run: `pnpm test:e2e -- --grep "v3-golden-path"`

Expected: FAIL because the full loop is not yet wired.

**Step 3: Fill only the gaps needed to make the golden paths work**

Do not expand scope during this step.

**Step 4: Run e2e tests to verify they pass**

Run: `pnpm test:e2e -- --grep "v3-golden-path"`

Expected: PASS

**Step 5: Run full verification**

Run:

```bash
pnpm -r typecheck
pnpm test:run
pnpm build
```

Expected: PASS

**Step 6: Commit**

```bash
git add tests/e2e/v3-golden-path-1.spec.ts tests/e2e/v3-golden-path-2.spec.ts tests/e2e/v3-golden-path-3.spec.ts
git add .
git commit -m "feat: ship v3 initial leader-centric loop"
```

## Post-V3.0 Expansion

Only after the first loop is used daily should the project expand toward:

- richer usage-burn optimization across multiple runtimes
- broader mixed-initiative behavior
- deeper capability management
- richer file operations
- standalone Brain browsing
- routines as a first-class product surface
- email/calendar integration in V3.1
