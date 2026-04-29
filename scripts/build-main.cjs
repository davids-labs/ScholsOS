const path = require("node:path");

const esbuild = require("esbuild");

const root = path.resolve(__dirname, "..");

async function build() {
  await Promise.all([
    esbuild.build({
      bundle: true,
      entryPoints: [path.join(root, "src/main/main.ts")],
      external: ["electron", "better-sqlite3"],
      format: "cjs",
      outfile: path.join(root, "dist-electron/main.js"),
      platform: "node",
    }),
    esbuild.build({
      bundle: true,
      entryPoints: [path.join(root, "src/preload/preload.ts")],
      external: ["electron"],
      format: "cjs",
      outfile: path.join(root, "dist-electron/preload.js"),
      platform: "node",
    }),
  ]);
}

module.exports = { build };

if (require.main === module) {
  build().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
