import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "../middleware/index.js";
import { brainRoutes } from "../routes/brain.js";
import { createBrainService } from "../services/brain.js";

function createMemoryDecision() {
  return {
    action: "save_memory" as const,
    user_response: "I extracted the core rule into reusable memory.",
    reasoning: "This is durable context that should be resurfaced later.",
    requires_review: false as const,
    effects: {
      memory: {
        title: "Leader decides, specialists execute",
        summary: "Always answer directly before delegating to a specialist.",
        links: ["project:paperclip-v3"],
      },
    },
  };
}

describe("brain service", () => {
  it("stores minimal reusable memory and retrieves it for related leader interactions", async () => {
    const service = createBrainService();

    const saved = await service.saveLeaderMemory({
      companyId: "company-1",
      userId: "user-1",
      decision: createMemoryDecision(),
      projectId: "paperclip-v3",
    });
    const retrieved = await service.retrieveRelevantMemory({
      companyId: "company-1",
      query: "Should the Leader answer directly before delegating?",
      projectId: "paperclip-v3",
    });

    expect(saved.title).toBe("Leader decides, specialists execute");
    expect(retrieved[0]?.id).toBe(saved.id);
    expect(retrieved[0]?.summary).toContain("answer directly before delegating");
  });
});

describe("brain routes", () => {
  it("persists and retrieves memory through the minimal brain route", async () => {
    const service = createBrainService();
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      (req as any).actor = {
        type: "board",
        userId: "user-1",
        companyIds: ["company-1"],
        source: "session",
        isInstanceAdmin: false,
      };
      next();
    });
    app.use(
      "/api",
      brainRoutes(undefined as never, {
        service,
        logActivityFn: vi.fn().mockResolvedValue(undefined),
      }),
    );
    app.use(errorHandler);

    const saved = await request(app).post("/api/brain/memories").send({
      companyId: "company-1",
      projectId: "paperclip-v3",
      decision: createMemoryDecision(),
    });
    const retrieved = await request(app)
      .get("/api/brain/memories")
      .query({
        companyId: "company-1",
        q: "directly before delegating",
        projectId: "paperclip-v3",
      });

    expect(saved.status).toBe(201);
    expect(retrieved.status).toBe(200);
    expect(retrieved.body[0]?.title).toBe("Leader decides, specialists execute");
  });
});
