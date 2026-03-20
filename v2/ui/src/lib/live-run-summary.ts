import type { TranscriptEntry } from "../adapters";

function compactWhitespace(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncate(value: string, max = 140): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function humanizeLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readCommand(input: unknown): string | null {
  if (typeof input === "string") return compactWhitespace(input);
  const record = asRecord(input);
  if (!record) return null;
  const value = record.command ?? record.cmd;
  return typeof value === "string" ? compactWhitespace(value) : null;
}

function summarizeToolName(entry: Extract<TranscriptEntry, { kind: "tool_call" }>): string {
  const humanized = humanizeLabel(entry.name);
  return humanized.charAt(0).toUpperCase() + humanized.slice(1).toLowerCase();
}

function summarizeToolStep(entry: Extract<TranscriptEntry, { kind: "tool_call" }>): string {
  const command = readCommand(entry.input);
  if (command) {
    return `Running command: ${truncate(command)}`;
  }
  return `Running ${humanizeLabel(entry.name).toLowerCase()}`;
}

function summarizeFailure(transcript: TranscriptEntry[]): string | null {
  for (let index = transcript.length - 1; index >= 0; index -= 1) {
    const entry = transcript[index]!;
    if (entry.kind === "result" && entry.isError) {
      return truncate(entry.errors[0] || compactWhitespace(entry.text) || "Run failed");
    }
    if (entry.kind === "stderr") {
      return truncate(compactWhitespace(entry.text));
    }
    if (entry.kind === "tool_result" && entry.isError) {
      return truncate(compactWhitespace(entry.content) || "Tool failed");
    }
  }
  return null;
}

function summarizeOutcome(transcript: TranscriptEntry[]): string | null {
  for (let index = transcript.length - 1; index >= 0; index -= 1) {
    const entry = transcript[index]!;
    if (entry.kind === "result" && !entry.isError) {
      const text = compactWhitespace(entry.text);
      return text ? truncate(text) : null;
    }
    if (entry.kind === "assistant") {
      const text = compactWhitespace(entry.text);
      if (text) return truncate(text);
    }
    if (entry.kind === "tool_result" && !entry.isError) {
      const text = compactWhitespace(entry.content);
      if (text) return truncate(text);
    }
  }
  return null;
}

export function summarizeLiveRun(input: {
  status: string;
  transcript: TranscriptEntry[];
  hasOutput: boolean;
}) {
  const { status, transcript, hasOutput } = input;
  const firstUserMessage = transcript.find((entry) => entry.kind === "user");
  const latestToolCall = [...transcript].reverse().find((entry): entry is Extract<TranscriptEntry, { kind: "tool_call" }> => entry.kind === "tool_call");
  const latestResult = [...transcript].reverse().find((entry): entry is Extract<TranscriptEntry, { kind: "result" }> => entry.kind === "result");
  const recentTools = [...new Set(
    transcript
      .filter((entry): entry is Extract<TranscriptEntry, { kind: "tool_call" }> => entry.kind === "tool_call")
      .map(summarizeToolName),
  )].slice(-3);

  const failureReason = summarizeFailure(transcript);
  const outcome = failureReason ? null : summarizeOutcome(transcript);

  let currentStep = !hasOutput ? "Waiting for run output" : "Working";
  if (failureReason) {
    currentStep = "Run failed";
  } else if (status === "succeeded") {
    currentStep = "Completed";
  } else if (latestToolCall) {
    currentStep = summarizeToolStep(latestToolCall);
  } else if (latestResult && !latestResult.isError) {
    currentStep = "Completed";
  }

  return {
    intent:
      firstUserMessage && compactWhitespace(firstUserMessage.text)
        ? truncate(compactWhitespace(firstUserMessage.text))
        : null,
    currentStep,
    recentTools,
    outcome,
    failureReason,
  };
}
