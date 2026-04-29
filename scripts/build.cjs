const path = require("node:path");

const { build: buildMain } = require("./build-main.cjs");

const root = path.resolve(__dirname, "..");

async function build() {
  const { build: viteBuild } = await import("vite");

  await buildMain();
  await viteBuild({
    configFile: path.join(root, "vite.config.ts"),
  });
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
