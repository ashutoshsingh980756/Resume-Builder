import { maxDraftBytes, draftSchema } from "@/features/resume/schema";
import { z } from "zod";
import { authenticated, error, readJson } from "@/server/http/api";
import { createResume, listResumes } from "@/server/resume/repository";

export function GET(request: Request) {
  return authenticated(request, async userId => Response.json(await listResumes(userId)));
}

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const draft = await readJson(request, draftSchema, maxDraftBytes);
    if (draft instanceof Response) return draft;
    const key = request.headers.get("Idempotency-Key") ?? undefined;
    if (key !== undefined && !z.uuid().safeParse(key).success) return error(400, "Invalid creation key.");
    return Response.json(await createResume(userId, draft, key), { status: 201 });
  });
}
