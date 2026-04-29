const { spawn } = require("node:child_process");
const path = require("node:path");

const waitOn = require("wait-on");

const root = path.resolve(__dirname, "..");
const rendererUrl = process.env.SCHOLS_DEV_URL || "http://127.0.0.1:5173";

let electronProcess;

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      env: process.env,
      shell: true,
      stdio: "inherit",
      ...options,
    });

    child.on("error", reject);
    child.on("exit", (code, signal) => {
      if (code === 0) {
        resolve();
        return;
      }

      const detail = signal ? `signal ${signal}` : `exit code ${code}`;
      reject(new Error(`${command} ${args.join(" ")} failed with ${detail}`));
    });
  });
}

function stopElectron() {
  if (electronProcess && !electronProcess.killed) {
    electronProcess.kill();
  }
}

async function startElectron() {
  await waitOn({
    resources: [rendererUrl],
    timeout: 60_000,
  });

  await run(process.execPath, [path.join(root, "scripts/build-main.cjs")], {
    shell: false,
  });

  const env = {
    ...process.env,
    VITE_DEV_SERVER_URL: rendererUrl,
  };
  delete env.ELECTRON_RUN_AS_NODE;

  const electronPath = require("electron");
  electronProcess = spawn(electronPath, ["."], {
    cwd: root,
    env,
    stdio: "inherit",
  });

  electronProcess.on("exit", (code) => {
    process.exit(code ?? 0);
  });
}

process.on("SIGINT", () => {
  stopElectron();
  process.exit(130);
});

process.on("SIGTERM", () => {
  stopElectron();
  process.exit(143);
});

startElectron().catch((error) => {
  console.error(error);
  process.exit(1);
});
