import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { loadTypeScript } from "./auth-fixture.mjs";

export async function startServer(t, origin, liveAI = false) {
  const env = { ...process.env, NODE_ENV: "production" };
  if (!liveAI) env.GOOGLE_GENERATIVE_AI_API_KEY = "test-only";
  const server = spawn(process.execPath, [
    loadTypeScript.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "32191",
  ], { stdio: "inherit", env });
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      const exit = once(server, "exit");
      server.kill();
      await exit;
    }
  });
  for (let i = 0; i < 100; i++) {
    assert.equal(server.exitCode, null);
    try {
      await fetch(origin + "/");
      return;
    } catch { await delay(100); }
  }
  throw new Error("Test server did not start.");
}
