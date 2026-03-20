# Paperclip V3 Leader Output Schema

This document defines the structured output contract for the `Leader`.

The purpose is to make `Leader` behavior:

- validatable
- testable
- debuggable
- cheap to execute safely

Without a structured schema, the system would have to guess what the `Leader` meant from freeform text. That is too fragile for a `Leader`-centric product.

## Design Goals

The schema should:

- keep V3.0 action types small
- separate user-facing text from system-facing effects
- support trust through short explicit reasoning
- avoid accidental side effects from invalid model output

## Top-Level Shape

The `Leader` returns a single JSON object with these top-level fields:

- `action`
- `user_response`
- `reasoning`
- `requires_review`
- `effects`

This keeps the contract small and makes it easy to validate before side effects run.

## V3.0 Action Types

Keep V3.0 to these action types only:

- `direct_answer`
- `capture_note`
- `create_or_update_task`
- `delegate`
- `save_memory`
- `follow_up`
- `propose`

Do not add more action types in V3.0 unless a golden path truly requires them.

## Minimal JSON Shape

```json
{
  "action": "direct_answer",
  "user_response": "I can answer this directly. Here is the best next step.",
  "reasoning": "No specialist execution is needed.",
  "requires_review": false,
  "effects": {}
}
```

## Action Semantics

### `direct_answer`

The `Leader` answers directly and does not create heavy durable side effects.

```json
{
  "action": "direct_answer",
  "user_response": "The main issue is that the Leader lacks a structured output schema.",
  "reasoning": "The request is answerable from current context.",
  "requires_review": false,
  "effects": {}
}
```

### `capture_note`

The input should be preserved but not yet turned into execution.

```json
{
  "action": "capture_note",
  "user_response": "I saved that as a note so we can shape it later.",
  "reasoning": "The input is worth keeping but is not yet a concrete execution request.",
  "requires_review": false,
  "effects": {
    "note": {
      "title": "Idea for onboarding simplification",
      "content": "Use a single first-run command box instead of a step-by-step flow."
    }
  }
}
```

### `create_or_update_task`

The `Leader` decides the request belongs in durable project work.

```json
{
  "action": "create_or_update_task",
  "user_response": "I turned this into a project task and linked it to the active V3 project.",
  "reasoning": "This is actionable work that should persist beyond the current chat turn.",
  "requires_review": false,
  "effects": {
    "task": {
      "mode": "create",
      "project_ref": "active",
      "title": "Define Leader output schema",
      "description": "Add a strict structured output contract for Leader decisions.",
      "priority": "high"
    }
  }
}
```

### `delegate`

The `Leader` decided that specialist execution adds clear value.

```json
{
  "action": "delegate",
  "user_response": "I am handing this to the research specialist because it needs focused external comparison.",
  "reasoning": "A specialist can execute better than a direct answer here.",
  "requires_review": false,
  "effects": {
    "delegation": {
      "agent": "research",
      "goal": "Compare three competitor positioning strategies",
      "expected_artifact_type": "report",
      "project_ref": "active",
      "task_ref": "current"
    }
  }
}
```

### `save_memory`

The `Leader` wants to preserve distilled reusable context.

```json
{
  "action": "save_memory",
  "user_response": "I extracted the core rule into reusable memory.",
  "reasoning": "This is durable context that should be resurfaced later.",
  "requires_review": false,
  "effects": {
    "memory": {
      "title": "Leader decides, specialists execute",
      "summary": "Core orchestration rule for V3.",
      "links": ["project:paperclip-v3"]
    }
  }
}
```

### `follow_up`

The `Leader` surfaces a proactive or continuity-related message.

```json
{
  "action": "follow_up",
  "user_response": "The research artifact is ready. The next step is to turn it into a positioning brief.",
  "reasoning": "A high-signal state change happened and is worth surfacing now.",
  "requires_review": false,
  "effects": {
    "follow_up": {
      "source": "artifact_ready",
      "project_ref": "active"
    }
  }
}
```

### `propose`

The `Leader` recommends structural change rather than performing it silently.

In V3.0, `propose` should remain lightweight:

- render in chat, decision log, or inbox-like review surface
- allow `approve` or `dismiss`
- avoid a heavyweight standalone proposal system
- use it mainly for structural suggestions that should not be executed silently

```json
{
  "action": "propose",
  "user_response": "I think we should enable the browser specialist for this project.",
  "reasoning": "The current request pattern repeatedly needs browser-assisted execution.",
  "requires_review": true,
  "effects": {
    "proposal": {
      "type": "enable_capability",
      "target": "browser-specialist",
      "estimated_usage_burn": "medium"
    }
  }
}
```

## Required Fields

Every `Leader` output must include:

- `action`
- `user_response`
- `reasoning`
- `requires_review`
- `effects`

## Validation Rules

- output must be valid JSON
- `action` must be one of the allowed enums
- `user_response` must be present even when the action is structural
- `reasoning` must be short and operational, not chain-of-thought
- `effects` must match the selected action
- unsafe or review-gated effects must set `requires_review: true`

## Review Gate

If the `Leader` wants to trigger something sensitive, it should not do so implicitly.

Examples:

- external side effect
- expensive or usage-heavy execution
- destructive operation
- enabling new capability outside the trusted local set

Those must appear as `requires_review: true`.

## Fallback Behavior

If parsing or validation fails:

1. do not execute side effects
2. record the raw output for debugging
3. show a safe fallback message in the UI
4. optionally retry once with a stricter repair instruction

The system should fail safe, not fail open.

## Decision Log Mapping

A `Leader Decision Log` entry should be derivable directly from schema fields:

- `action`
- `reasoning`
- `requires_review`
- applied effect summary

That keeps the decision log consistent with actual system behavior.

## Eval Expectations

The eval set for the `Leader` should not assert full natural-language outputs.

It should primarily assert:

- selected `action`
- whether review was required
- whether the correct kind of effect was chosen

Example:

- input: `"research Notion competitors"`
- expected action: `delegate`
- expected target agent: `research`

This is what makes `Leader` behavior measurable.
