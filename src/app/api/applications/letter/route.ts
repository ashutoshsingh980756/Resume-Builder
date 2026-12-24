import { prisma } from "@/server/db/prisma";
import { authenticated, error, readJson } from "@/server/http/api";
import { identity } from "@/features/applications/model";
import { contentSchema } from "@/features/resume/schema";

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, identity, 2048);
    if (body instanceof Response) return body;
    const app = await prisma.application.findFirst({ where: { ...body, userId } });
    if (!app?.resumeId || !app.submitted) return error(404, "Linked résumé unavailable.");
    const resume = await prisma.resume.findFirst({
      where: { id: app.resumeId, userId },
      select: { version: true, content: true, revisions: {
        where: { version: app.submitted }, select: { content: true },
      } },
    });
    const parsed = contentSchema.safeParse(resume?.version === app.submitted ? resume.content : resume?.revisions[0]?.content);
    if (!parsed.success) return error(404, "Submitted version unavailable.");
    const data = parsed.data;
    const example = data.experience.find(item => item.description.trim())?.description.trim() || data.projects?.trim();
    const letter = [
      "Dear " + app.company + " hiring team,",
      "I am applying for the " + app.role + " position at " + app.company + ".",
      data.summary.trim(), example,
      "I would welcome the opportunity to discuss how I could contribute to your team.",
      "Best regards,\n" + data.name,
    ].filter(Boolean).join("\n\n");
    return Response.json({ letter, font: data.design?.font ?? "Default" });
  });
}
