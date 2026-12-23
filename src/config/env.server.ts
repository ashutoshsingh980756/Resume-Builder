import { z } from "zod";

function isLoopback(host: string) {
  return host === "localhost" || host === "127.0.0.1";
}

const originSchema = z.url().refine(value => {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") return false;
  if (url.protocol === "https:") return true;
  return url.protocol === "http:" && isLoopback(url.hostname);
});

const config = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  BETTER_AUTH_SECRET: z.string().trim().min(32),
  BETTER_AUTH_URL: originSchema,
});

const parsed = config.safeParse(process.env);
// Allow a build without deployment secrets. Fail closed at request time.
export const authEnv = parsed.success ? parsed.data : null;
export const localPasswordAuth = Boolean(
  authEnv && process.env.NODE_ENV === "development" &&
  process.env.LOCAL_PASSWORD_AUTH === "true" &&
  authEnv.DATABASE_URL ===
    `postgresql://resume_admin@localhost:55439/resume_builder?host=${process.cwd()}/.local-db` &&
  isLoopback(new URL(authEnv.BETTER_AUTH_URL).hostname)
);

export function trustedOrigins() {
  const origins = authEnv ? [new URL(authEnv.BETTER_AUTH_URL).origin] : [];
  const extra = originSchema.safeParse(process.env.LOCAL_AUTH_ORIGIN);
  if (localPasswordAuth && extra.success) {
    const local = new URL(extra.data);
    const base = new URL(origins[0]);
    if (local.port === base.port && local.protocol === base.protocol) origins.push(local.origin);
  }
  return origins;
}

export function geminiApiKey() {
  return process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim();
}
