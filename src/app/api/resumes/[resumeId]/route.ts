import { maxDraftBytes, updateSchema } from "@/features/resume/schema";
import { authenticated, error, readJson } from "@/server/http/api";
import { deleteResume, getResume, updateResume } from "@/server/resume/repository";

type Context = { params: Promise<{ resumeId: string }> };
const missing = () => error(404, "Résumé not found.");

export function GET(request: Request, { params }: Context) {
  return authenticated(request, async userId => {
    const resume = await getResume(userId, (await params).resumeId);
    return resume ? Response.json(resume) : missing();
  });
}

export function PUT(request: Request, { params }: Context) {
  return authenticated(request, async userId => {
    const body = await readJson(request, updateSchema, maxDraftBytes);
    if (body instanceof Response) return body;
    const { version, ...draft } = body;
    const { resumeId } = await params;
    const result = await updateResume(userId, resumeId, version, draft);
    if (result === "missing") return missing();
    if (result === "conflict") return error(409, "A newer version exists. Reload before saving.");
    return Response.json({ id: resumeId, version: version + 1 });
  });
}

export function DELETE(request: Request, { params }: Context) {
  return authenticated(request, async userId => {
    const deleted = await deleteResume(userId, (await params).resumeId);
    return deleted ? new Response(null, { status: 204 }) : missing();
  });
}
