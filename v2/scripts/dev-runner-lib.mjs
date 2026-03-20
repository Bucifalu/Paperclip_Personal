import path from "node:path";

export function resolvePnpmRunner({ platform = process.platform } = {}) {
  if (platform === "win32") {
    return {
      command: "corepack.cmd",
      prefixArgs: ["pnpm"],
    };
  }

  return {
    command: "pnpm",
    prefixArgs: [],
  };
}

export function buildPnpmCommand(args, options = {}) {
  const runner = resolvePnpmRunner(options);
  return {
    command: runner.command,
    args: [...runner.prefixArgs, ...args],
  };
}

export function buildPackageBinCommand({
  repoRoot,
  packagePathSegments,
  binName,
  args,
  platform = process.platform,
}) {
  const executableName = platform === "win32" ? `${binName}.cmd` : binName;
  return {
    command: path.join(repoRoot, ...packagePathSegments, "node_modules", ".bin", executableName),
    args,
  };
}
