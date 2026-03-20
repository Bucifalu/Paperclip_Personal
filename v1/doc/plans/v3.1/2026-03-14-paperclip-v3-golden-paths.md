# Paperclip V3 Golden Paths

These are the three end-to-end workflows V3.0 must support before scope expands.

## Golden Path 1 - Capture To Artifact

### Goal

Take one raw input from the user and turn it into useful project work that returns an artifact.

### Flow

1. The user opens Paperclip and writes a raw request to the `Leader`.
2. The `Leader` decides whether the request is:
   - answerable directly
   - a project task candidate
   - specialist work that needs delegation
3. If needed, Paperclip creates or updates a project and an inline task.
4. The `Leader` either:
   - answers directly, or
   - delegates to a specialist with a compact context package
5. The specialist returns a result.
6. Paperclip stores the result as an artifact linked to the project task.
7. The user sees the artifact in project context and can continue or promote parts of it to memory.

### Success signal

The user ends with a project task and an artifact worth keeping.

## Golden Path 2 - Morning Check-In

### Goal

Let the user open Paperclip and immediately understand what matters today.

### Flow

1. The user opens `Home`.
2. Home shows:
   - active projects
   - tasks needing attention
   - recent artifacts
   - blocked or review-needed items
   - relevant memory for the currently active work
3. The user clicks into one project.
4. The user reviews a returned artifact or blocker.
5. The user either:
   - approves a next step
   - asks the `Leader` to continue
   - opens direct chat with a specialist

### Success signal

Within a minute, the user knows what to do next and can continue work without hunting through old chats or files.

## Golden Path 3 - Direct Specialist Chat To Durable Work

### Goal

Allow direct specialist collaboration without losing durable state.

### Flow

1. The user opens `Chat`.
2. The user selects a specialist agent directly.
3. The user works with that agent in freeform mode.
4. A useful message or output is promoted into one of:
   - project task
   - artifact
   - brain item
5. The promoted object is linked back to the source chat message.
6. The `Leader` can later reuse that result in managed mode.

### Success signal

Direct chat feels fluid, but important output does not disappear into transcript history.

## Non-goals For V3.0

The golden paths do not require:

- a dedicated proposals page
- a dedicated routines page
- a dedicated files page
- generalized multi-provider routing
- full-blown memory browsing UX

If a feature does not improve one of these three flows, it should probably wait.
