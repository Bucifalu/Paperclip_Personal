import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { errorHandler } from "../middleware/index.js";
import { leaderRoutes } from "../routes/leader.js";
import {
  leaderService,
  type LeaderEvalFixture,
  type LeaderEvalFixtureExpected,
} from "../services/leader.js";

const fixturePath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "leader-evals.json",
);

const evalFixtures = JSON.parse(readFileSync(fixturePath, "utf8")) as LeaderEvalFixture[];

function createApp() {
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
  app.use("/api", leaderRoutes());
  app.use(errorHandler);
  return app;
}

function assertExpectedDecision(
  decision: Awaited<ReturnType<ReturnType<typeof leaderService>["decide"]>>,
  expected: LeaderEvalFixtureExpected,
) {
  expect(decision.action).toBe(expected.action);
  if (expected.requires_review !== undefined) {
    expect(decision.requires_review).toBe(expected.requires_review);
  }

  if (expected.delegation_agent) {
    if (decision.action !== "delegate") {
      throw new Error("expected delegate action for delegation assertion");
    }
    expect(decision.effects.delegation.agent).toBe(expected.delegation_agent);
  }
}

describe("leader routes", () => {
  it("returns direct_answer for a simple question", async () => {
    const res = await request(createApp()).post("/api/leader").send({
      message: "What is the next best step for the V3 Leader contract?",
    });

    expect(res.status).toBe(200);
    expect(res.body.action).toBe("direct_answer");
    expect(res.body.requires_review).toBe(false);
  });

  it("returns delegate for research-like requests", async () => {
    const res = await request(createApp()).post("/api/leader").send({
      message: "Research three Notion competitors and compare their positioning.",
    });

    expect(res.status).toBe(200);
    expect(res.body.action).toBe("delegate");
    expect(res.body.effects.delegation.agent).toBe("research");
  });
});

describe("leader eval fixtures", () => {
  it("matches the expected action selection for representative inputs", async () => {
    const service = leaderService();

    for (const fixture of evalFixtures) {
      const decision = await service.decide(fixture.input);
      assertExpectedDecision(decision, fixture.expected);
    }
  });
});
