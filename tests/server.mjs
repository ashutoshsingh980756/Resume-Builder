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
      // A stuck keep-alive connection must not hold the test runner open.
      const force = setTimeout(() => server.kill("SIGKILL"), 5000);
      try {
        await exit;
      } finally {
        clearTimeout(force);
      }
    }
  });
  for (let i = 0; i < 100; i++) {
    assert.equal(server.exitCode, null);
    try {
      const response = await fetch(origin + "/", { signal: AbortSignal.timeout(5000) });
      await response.body?.cancel();
      return;
    } catch { await delay(100); }
  }
  throw new Error("Test server did not start.");
}
