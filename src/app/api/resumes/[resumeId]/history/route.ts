import { authenticated, error } from "@/server/http/api";
import { history } from "@/server/resume/repository";

export function GET(request: Request, { params }: { params: Promise<{ resumeId: string }> }) {
  return authenticated(request, async userId => {
    const revisions = await history(userId, (await params).resumeId);
    return revisions ? Response.json(revisions) : error(404, "Résumé not found.");
  });
}
