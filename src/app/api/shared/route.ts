import { z } from "zod";
import { readJson } from "@/server/http/api";
import { digest, readPublication } from "@/server/publications";

export async function POST(request: Request) {
  const body = await readJson(request, z.strictObject({ token: z.string().regex(/^[a-zA-Z0-9_-]{43}$/) }), 256);
  if (body instanceof Response) return body;
  const snapshot = await readPublication({ kind: "private", tokenHash: digest(body.token) });
  return Response.json(snapshot, { status: snapshot ? 200 : 404, headers: {
    "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow",
  } });
}
