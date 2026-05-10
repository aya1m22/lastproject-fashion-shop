import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const tsxBin = path.resolve(rootDir, "node_modules", "tsx", "dist", "cli.mjs");
const entry = path.resolve(currentDir, "_core", "index.ts");
const withClient = process.argv.includes("--with-client");

const child = spawn(process.execPath, [tsxBin, "watch", entry], {
  cwd: rootDir,
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "development",
    PORT: process.env.PORT || "3000",
    SERVE_CLIENT: withClient ? "true" : "false",
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
