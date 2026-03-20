import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  findAvailableEmbeddedPostgresPort,
  getEmbeddedPostgresResolveCandidates,
  resolveEmbeddedPostgresPortForDataDir,
} from "./migration-runtime.js";

test("embedded postgres resolution checks workspace package directories", () => {
  const cwd = "D:/Projects/Paperclip/packages/db";
  const candidates = getEmbeddedPostgresResolveCandidates(import.meta.url, cwd);
  const repoRoot = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)));

  assert.ok(candidates.includes(repoRoot));
  assert.ok(candidates.includes(path.resolve(repoRoot, "server")));
  assert.ok(candidates.includes(path.resolve(repoRoot, "cli")));
  assert.equal(candidates.at(-1), cwd);
  assert.ok(!candidates.includes(path.resolve(repoRoot, "packages/server")));
  assert.ok(!candidates.includes(path.resolve(repoRoot, "packages/cli")));
});

test("findAvailableEmbeddedPostgresPort keeps the preferred port when it is free", async () => {
  const probes: number[] = [];
  const port = await findAvailableEmbeddedPostgresPort(54329, async (candidate) => {
    probes.push(candidate);
    return candidate === 54329;
  });

  assert.equal(port, 54329);
  assert.deepEqual(probes, [54329]);
});

test("findAvailableEmbeddedPostgresPort increments until it finds a free port", async () => {
  const probes: number[] = [];
  const port = await findAvailableEmbeddedPostgresPort(54329, async (candidate) => {
    probes.push(candidate);
    return candidate === 54331;
  });

  assert.equal(port, 54331);
  assert.deepEqual(probes, [54329, 54330, 54331]);
});

test("resolveEmbeddedPostgresPortForDataDir reuses the running port when pid state is valid", async () => {
  const result = await resolveEmbeddedPostgresPortForDataDir({
    preferredPort: 54329,
    runningPort: 54334,
    hasRunningPid: true,
  });

  assert.deepEqual(result, { port: 54334, reuseExisting: true });
});

test("resolveEmbeddedPostgresPortForDataDir reuses a healthy preferred port when pid file is missing", async () => {
  const checkedReachability: number[] = [];
  const checkedAvailability: number[] = [];

  const result = await resolveEmbeddedPostgresPortForDataDir({
    preferredPort: 54334,
    runningPort: null,
    hasRunningPid: false,
    isPostgresReachable: async (port) => {
      checkedReachability.push(port);
      return port === 54334;
    },
    isPortAvailable: async (port) => {
      checkedAvailability.push(port);
      return false;
    },
  });

  assert.deepEqual(result, { port: 54334, reuseExisting: true });
  assert.deepEqual(checkedReachability, [54334]);
  assert.deepEqual(checkedAvailability, []);
});

test("resolveEmbeddedPostgresPortForDataDir allocates a new port when no existing server is reusable", async () => {
  const checkedReachability: number[] = [];
  const checkedAvailability: number[] = [];

  const result = await resolveEmbeddedPostgresPortForDataDir({
    preferredPort: 54334,
    runningPort: 54334,
    hasRunningPid: false,
    isPostgresReachable: async (port) => {
      checkedReachability.push(port);
      return false;
    },
    isPortAvailable: async (port) => {
      checkedAvailability.push(port);
      return port === 54336;
    },
  });

  assert.deepEqual(result, { port: 54336, reuseExisting: false });
  assert.deepEqual(checkedReachability, [54334]);
  assert.deepEqual(checkedAvailability, [54334, 54335, 54336]);
});
