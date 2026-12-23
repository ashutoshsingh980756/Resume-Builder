import "server-only";
import { trustedOrigins } from "@/config/env.server";
import type { z } from "zod";
import { currentUser } from "../auth/session";

export function error(status: number, message: string) {
  return Response.json({ message }, { status });
}

export async function authenticated(request: Request, action: (userId: string) => Promise<Response>) {
  try {
    const user = await currentUser();
    if (!user) return error(401, "Sign in to continue.");
    const editor = request.headers.get("X-Editor-Account");
    if (editor && editor !== user.id) return error(403, "Account changed. Sign back in before saving.");
    const origin = request.headers.get("origin");
    if (origin && !trustedOrigins().includes(origin)) {
      return error(403, "Origin not allowed.");
    }
    const response = await action(user.id);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return error(500, "Request failed. Please try again.");
  }
}

async function readBody(reader: ReadableStreamDefaultReader<Uint8Array>, limit: number) {
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return body + decoder.decode();
    size += value.byteLength;
    if (size > limit) {
      void reader.cancel().catch(() => {});
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function readJson<T>(request: Request, schema: z.ZodType<T>, limit: number) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return error(415, "Expected application/json.");
  if (!request.body) return error(400, "Missing body.");

  const tooLarge = () => error(413, "Request too large.");
  if (Number(request.headers.get("content-length")) > limit) return tooLarge();
  try {
    const body = await readBody(request.body.getReader(), limit);
    if (body === null) return tooLarge();
    const result = schema.safeParse(JSON.parse(body));
    if (!result.success) return error(400, "Invalid request fields.");
    return result.data;
  } catch {
    return error(400, "Invalid JSON.");
  }
}
