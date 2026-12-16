import { defineConfig, devices } from "@playwright/test";
import { realpathSync } from "node:fs";

const configDirectory = realpathSync(process.cwd());
// Równoległe worktree (builderzy) potrzebują osobnych portów: inaczej reuseExistingServer testuje cudzy kod.
const port = process.env.PW_PORT ?? "3010";

export default defineConfig({
  testDir: "./src/features",
  testMatch: "**/browser/*.spec.ts",
  // P-2026-11-13-10: przy domyślnej liczbie workerów pełny zestaw padał losowo pod obciążeniem maszyny (2 przebiegi: 5 i 4
  // testów, za każdym razem inne, w izolacji zielone). Dwa workery zostawiają dev serverowi (webpack) zapas CPU.
  workers: 2,
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
    launchOptions: { args: ["--mute-audio"] },
  },
  webServer: {
    command: `npm run dev -- --webpack --hostname 127.0.0.1 --port ${port}`,
    cwd: configDirectory,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
    stdout: "ignore",
    stderr: "pipe",
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } },
    },
    {
      name: "chromium-mobile",
      use: { ...devices["Pixel 5"], viewport: { width: 390, height: 844 } },
    },
  ],
});
