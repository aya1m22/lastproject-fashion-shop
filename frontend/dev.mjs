import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const viteBin = path.resolve(rootDir, "node_modules", "vite", "bin", "vite.js");
const viteConfig = path.resolve(rootDir, "vite.config.ts");
const port = process.env.PORT || "5173";

const child = spawn(process.execPath, [viteBin, "--config", viteConfig, "--host", "0.0.0.0", "--port", port], {
  cwd: rootDir,
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_API_TARGET: process.env.VITE_API_TARGET || "http://localhost:3000",
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
