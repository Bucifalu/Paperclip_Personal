import { existsSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import postgres from "postgres";
import { ensurePostgresDatabase } from "./client.js";
import { resolveDatabaseTarget } from "./runtime-config.js";

type EmbeddedPostgresInstance = {
  initialise(): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;
};

type EmbeddedPostgresCtor = new (opts: {
  databaseDir: string;
  user: string;
  password: string;
  port: number;
  persistent: boolean;
  onLog?: (message: unknown) => void;
  onError?: (message: unknown) => void;
}) => EmbeddedPostgresInstance;

export type MigrationConnection = {
  connectionString: string;
  source: string;
  stop: () => Promise<void>;
};

type ResolveEmbeddedPostgresPortOptions = {
  preferredPort: number;
  runningPort: number | null;
  hasRunningPid: boolean;
  isPortAvailable?: (port: number) => Promise<boolean>;
  isPostgresReachable?: (port: number) => Promise<boolean>;
};

export function getEmbeddedPostgresResolveCandidates(
  moduleUrl: string,
  cwd: string = process.cwd(),
): string[] {
  const repoRoot = path.resolve(fileURLToPath(new URL("../../..", moduleUrl)));
  return [
    repoRoot,
    path.resolve(repoRoot, "server"),
    path.resolve(repoRoot, "cli"),
    cwd,
  ];
}

async function canBindPort(port: number): Promise<boolean> {
  return await new Promise((resolve) => {
    const server = net.createServer();

    server.once("error", () => {
      resolve(false);
    });

    server.once("listening", () => {
      server.close(() => resolve(true));
    });

    server.listen(port, "127.0.0.1");
  });
}

export async function findAvailableEmbeddedPostgresPort(
  preferredPort: number,
  isPortAvailable: (port: number) => Promise<boolean> = canBindPort,
): Promise<number> {
  let candidate = preferredPort;

  while (!(await isPortAvailable(candidate))) {
    candidate += 1;
  }

  return candidate;
}

async function canReachEmbeddedPostgres(port: number): Promise<boolean> {
  const sql = postgres(`postgres://paperclip:paperclip@127.0.0.1:${port}/postgres`, {
    max: 1,
    connect_timeout: 2,
    idle_timeout: 1,
    onnotice: () => {},
  });

  try {
    await sql.unsafe("select 1");
    return true;
  } catch {
    return false;
  } finally {
    await sql.end({ timeout: 1 });
  }
}

export async function resolveEmbeddedPostgresPortForDataDir({
  preferredPort,
  runningPort,
  hasRunningPid,
  isPortAvailable = canBindPort,
  isPostgresReachable = canReachEmbeddedPostgres,
}: ResolveEmbeddedPostgresPortOptions): Promise<{ port: number; reuseExisting: boolean }> {
  if (hasRunningPid) {
    return {
      port: runningPort ?? preferredPort,
      reuseExisting: true,
    };
  }

  const reusablePorts = Array.from(new Set([runningPort, preferredPort]))
    .filter((port): port is number => typeof port === "number" && Number.isInteger(port) && port > 0);

  for (const candidate of reusablePorts) {
    if (await isPostgresReachable(candidate)) {
      return {
        port: candidate,
        reuseExisting: true,
      };
    }
  }

  return {
    port: await findAvailableEmbeddedPostgresPort(preferredPort, isPortAvailable),
    reuseExisting: false,
  };
}

function readRunningPostmasterPid(postmasterPidFile: string): number | null {
  if (!existsSync(postmasterPidFile)) return null;
  try {
    const pid = Number(readFileSync(postmasterPidFile, "utf8").split("\n")[0]?.trim());
    if (!Number.isInteger(pid) || pid <= 0) return null;
    process.kill(pid, 0);
    return pid;
  } catch {
    return null;
  }
}

function readPidFilePort(postmasterPidFile: string): number | null {
  if (!existsSync(postmasterPidFile)) return null;
  try {
    const lines = readFileSync(postmasterPidFile, "utf8").split("\n");
    const port = Number(lines[3]?.trim());
    return Number.isInteger(port) && port > 0 ? port : null;
  } catch {
    return null;
  }
}

export function readEmbeddedPostgresPortHint(dataDir: string): number | null {
  const postmasterPidFile = path.resolve(dataDir, "postmaster.pid");
  const pidFilePort = readPidFilePort(postmasterPidFile);
  if (pidFilePort) return pidFilePort;

  const postmasterOptsFile = path.resolve(dataDir, "postmaster.opts");
  if (!existsSync(postmasterOptsFile)) return null;

  try {
    const contents = readFileSync(postmasterOptsFile, "utf8");
    const quotedMatch = contents.match(/"-p"\s+"(\d+)"/);
    if (quotedMatch) {
      const port = Number(quotedMatch[1]);
      if (Number.isInteger(port) && port > 0) return port;
    }

    const bareMatch = contents.match(/\s-p\s+(\d+)(?:\s|$)/);
    if (bareMatch) {
      const port = Number(bareMatch[1]);
      if (Number.isInteger(port) && port > 0) return port;
    }
  } catch {
    return null;
  }

  return null;
}

async function loadEmbeddedPostgresCtor(): Promise<EmbeddedPostgresCtor> {
  const require = createRequire(import.meta.url);
  const resolveCandidates = getEmbeddedPostgresResolveCandidates(import.meta.url);

  try {
    const resolvedModulePath = require.resolve("embedded-postgres", { paths: resolveCandidates });
    const mod = await import(pathToFileURL(resolvedModulePath).href);
    return mod.default as EmbeddedPostgresCtor;
  } catch {
    throw new Error(
      "Embedded PostgreSQL support requires dependency `embedded-postgres`. Reinstall dependencies and try again.",
    );
  }
}

async function ensureEmbeddedPostgresConnection(
  dataDir: string,
  preferredPort: number,
): Promise<MigrationConnection> {
  const EmbeddedPostgres = await loadEmbeddedPostgresCtor();
  const postmasterPidFile = path.resolve(dataDir, "postmaster.pid");
  const runningPid = readRunningPostmasterPid(postmasterPidFile);
  const runningPort = readEmbeddedPostgresPortHint(dataDir);
  const resolvedPort = await resolveEmbeddedPostgresPortForDataDir({
    preferredPort,
    runningPort,
    hasRunningPid: runningPid !== null,
  });

  if (resolvedPort.reuseExisting) {
    const port = resolvedPort.port;
    const adminConnectionString = `postgres://paperclip:paperclip@127.0.0.1:${port}/postgres`;
    await ensurePostgresDatabase(adminConnectionString, "paperclip");
    return {
      connectionString: `postgres://paperclip:paperclip@127.0.0.1:${port}/paperclip`,
      source: `embedded-postgres@${port}`,
      stop: async () => {},
    };
  }

  const port = resolvedPort.port;
  const instance = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "paperclip",
    password: "paperclip",
    port,
    persistent: true,
    onLog: () => {},
    onError: () => {},
  });

  if (!existsSync(path.resolve(dataDir, "PG_VERSION"))) {
    await instance.initialise();
  }
  if (existsSync(postmasterPidFile)) {
    rmSync(postmasterPidFile, { force: true });
  }
  await instance.start();

  const adminConnectionString = `postgres://paperclip:paperclip@127.0.0.1:${port}/postgres`;
  await ensurePostgresDatabase(adminConnectionString, "paperclip");

  return {
    connectionString: `postgres://paperclip:paperclip@127.0.0.1:${port}/paperclip`,
    source: `embedded-postgres@${port}`,
    stop: async () => {
      await instance.stop();
    },
  };
}

export async function resolveMigrationConnection(): Promise<MigrationConnection> {
  const target = resolveDatabaseTarget();
  if (target.mode === "postgres") {
    return {
      connectionString: target.connectionString,
      source: target.source,
      stop: async () => {},
    };
  }

  return ensureEmbeddedPostgresConnection(target.dataDir, target.port);
}
