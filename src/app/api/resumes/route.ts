import { maxDraftBytes, draftSchema } from "@/features/resume/schema";
import { authenticated, readJson } from "@/server/http/api";
import { createResume, listResumes } from "@/server/resume/repository";

export function GET(request: Request) {
  return authenticated(request, async userId => Response.json(await listResumes(userId)));
}

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const draft = await readJson(request, draftSchema, maxDraftBytes);
    if (draft instanceof Response) return draft;
    return Response.json(await createResume(userId, draft), { status: 201 });
  });
}
