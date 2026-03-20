# Paperclip V3 Specialist Contract

This document defines the minimal contract for specialist agents in V3.0.

The goal is to prevent the system from becoming strict on the `Leader` side and vague on the specialist side.

## Purpose

Specialists should be simple execution modules.

They should:

- receive a compact brief from the `Leader`
- do one focused kind of work
- return a predictable result

They should not:

- inherit full project history
- do their own broad coordination
- decide product structure independently

## Specialist Input Contract

Every specialist invocation should receive a compact structured package:

```ts
type SpecialistInput = {
  specialist: string;
  goal: string;
  expectedArtifactType: string;
  projectSummary?: string;
  taskSummary?: string;
  artifactSummaries?: string[];
  memorySummaries?: string[];
  constraints: {
    runtime: string;
    internetAllowed: boolean;
    reviewRequiredForSensitiveActions: boolean;
    usagePreference: "low" | "balanced" | "high-value";
  };
};
```

## Input Rules

- pass only what the specialist needs
- prefer summaries over raw transcripts
- keep the goal explicit
- define the expected artifact type up front
- include constraints every time

## Specialist Output Contract

V3.0 specialists should return a compact structured result:

```ts
type SpecialistOutput = {
  status: "completed" | "blocked" | "failed";
  summary: string;
  artifact?: {
    type: string;
    title: string;
    body: string;
  };
  blocker?: string;
  recommendedNextStep?: string;
};
```

## Output Rules

- `summary` is mandatory
- `artifact` is optional but preferred for successful work
- `blocker` is required when `status = blocked`
- `recommendedNextStep` should be short and concrete
- avoid returning only raw conversational text

## Why This Matters

The `Leader` should synthesize specialist output, not parse arbitrary freeform chaos.

With this contract:

- specialist output becomes easier to validate
- artifact creation is more reliable
- synthesis is cheaper and less fragile

## Specialist Categories In V3.0

V3.0 should start with one real specialist path only.

Recommended first specialist:

- `research`

Possible later specialists:

- `coding`
- `browser`
- `writing`
- `file-ops`

Do not build many specialist paths until one works reliably.

## Failure Handling

If specialist output is invalid:

1. do not silently trust it
2. record the raw output for debugging
3. convert to a blocked or failed result
4. let the `Leader` surface a safe summary to the user

The system should fail safe here too.

## Relationship To Leader

The `Leader` remains responsible for:

- choosing the specialist
- preparing the brief
- deciding whether the result should become an artifact
- deciding whether anything should be saved to memory

The specialist is responsible only for focused execution.
