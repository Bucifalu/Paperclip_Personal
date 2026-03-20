import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

import {
  buildPackageBinCommand,
  buildPnpmCommand,
  resolvePnpmRunner,
} from "./dev-runner-lib.mjs";

test("resolvePnpmRunner uses corepack on Windows", () => {
  assert.deepEqual(resolvePnpmRunner({ platform: "win32" }), {
    command: "corepack.cmd",
    prefixArgs: ["pnpm"],
  });
});

test("resolvePnpmRunner uses pnpm directly on non-Windows platforms", () => {
  assert.deepEqual(resolvePnpmRunner({ platform: "linux" }), {
    command: "pnpm",
    prefixArgs: [],
  });
});

test("buildPnpmCommand prefixes pnpm arguments for the selected runner", () => {
  assert.deepEqual(
    buildPnpmCommand(["--filter", "@paperclipai/server", "dev"], { platform: "win32" }),
    {
      command: "corepack.cmd",
      args: ["pnpm", "--filter", "@paperclipai/server", "dev"],
    },
  );
});

test("buildPackageBinCommand resolves the Windows package binary path", () => {
  assert.deepEqual(
    buildPackageBinCommand({
      repoRoot: "D:/Projects/Paperclip",
      packagePathSegments: ["packages", "db"],
      binName: "tsx",
      args: ["src/migration-status.ts", "--json"],
      platform: "win32",
    }),
    {
      command: path.win32.join("D:/Projects/Paperclip", "packages", "db", "node_modules", ".bin", "tsx.cmd"),
      args: ["src/migration-status.ts", "--json"],
    },
  );
});
