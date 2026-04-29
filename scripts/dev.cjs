const { spawn } = require("node:child_process");
const path = require("node:path");

const { build: buildMain } = require("./build-main.cjs");

const root = path.resolve(__dirname, "..");

let electronProcess;
let server;
let shuttingDown = false;

async function closeServer() {
  if (server) {
    await server.close();
    server = undefined;
  }
}

async function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;

  if (electronProcess && !electronProcess.killed) {
    electronProcess.kill();
  }

  await closeServer();
  process.exit(code);
}

async function main() {
  const { createServer } = await import("vite");

  server = await createServer({
    configFile: path.join(root, "vite.config.ts"),
    server: {
      host: "127.0.0.1",
    },
  });

  await server.listen();
  server.printUrls();

  const rendererUrl =
    server.resolvedUrls?.local?.[0]?.replace(/\/$/, "") ||
    "http://127.0.0.1:5173";

  await buildMain();

  const env = {
    ...process.env,
    NODE_ENV: "development",
    VITE_DEV_SERVER_URL: rendererUrl,
  };
  delete env.ELECTRON_RUN_AS_NODE;

  const electronPath = require("electron");
  electronProcess = spawn(electronPath, ["."], {
    cwd: root,
    env,
    stdio: "inherit",
  });

  electronProcess.on("exit", async (code) => {
    await shutdown(code ?? 0);
  });
}

process.on("SIGINT", () => {
  void shutdown(130);
});

process.on("SIGTERM", () => {
  void shutdown(143);
});

main().catch(async (error) => {
  console.error(error);
  await closeServer();
  process.exit(1);
});
