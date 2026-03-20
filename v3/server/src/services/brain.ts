import { safeParseLeaderOutput } from "@paperclipai/shared";
import { unprocessable } from "../errors.js";

export interface BrainMemoryItem {
  id: string;
  companyId: string;
  userId: string;
  projectId?: string;
  title: string;
  summary: string;
  links: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateBrainServiceOptions {
  now?: () => Date;
}

function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .match(/[a-z0-9_-]+/g)
    ?.filter((token) => token.length > 1) ?? [];
}

function scoreMemory(item: BrainMemoryItem, query: string, projectId?: string): number {
  const queryTerms = new Set(tokenize(query));
  const haystackTerms = [
    ...tokenize(item.title),
    ...tokenize(item.summary),
    ...item.links.flatMap((link) => tokenize(link)),
  ];

  let score = 0;
  for (const term of haystackTerms) {
    if (queryTerms.has(term)) {
      score += 1;
    }
  }

  if (projectId && item.projectId === projectId) {
    score += 3;
  }

  return score;
}

export function createBrainService(options: CreateBrainServiceOptions = {}) {
  const now = options.now ?? (() => new Date());
  const memories = new Map<string, BrainMemoryItem>();
  let memoryCounter = 0;

  function nextMemoryId() {
    memoryCounter += 1;
    return `brain-memory-${memoryCounter}`;
  }

  return {
    async saveLeaderMemory(input: {
      companyId: string;
      userId: string;
      projectId?: string;
      decision: unknown;
    }): Promise<BrainMemoryItem> {
      const parsed = safeParseLeaderOutput(input.decision);
      if (!parsed.success) {
        throw unprocessable("Invalid Leader output", parsed.error.issues);
      }
      if (parsed.data.action !== "save_memory") {
        throw unprocessable("Leader output must be save_memory for brain persistence");
      }

      const timestamp = now().toISOString();
      const memory: BrainMemoryItem = {
        id: nextMemoryId(),
        companyId: input.companyId,
        userId: input.userId,
        projectId: input.projectId,
        title: parsed.data.effects.memory.title,
        summary: parsed.data.effects.memory.summary,
        links: parsed.data.effects.memory.links ?? [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      memories.set(memory.id, memory);
      return { ...memory, links: [...memory.links] };
    },

    async retrieveRelevantMemory(input: {
      companyId: string;
      query: string;
      projectId?: string;
      limit?: number;
    }): Promise<BrainMemoryItem[]> {
      const limit = Math.max(1, input.limit ?? 5);
      return Array.from(memories.values())
        .filter((item) => item.companyId === input.companyId)
        .map((item) => ({ item, score: scoreMemory(item, input.query, input.projectId) }))
        .filter((entry) => entry.score > 0)
        .sort((left, right) => {
          if (right.score !== left.score) return right.score - left.score;
          return right.item.updatedAt.localeCompare(left.item.updatedAt);
        })
        .slice(0, limit)
        .map(({ item }) => ({ ...item, links: [...item.links] }));
    },
  };
}
