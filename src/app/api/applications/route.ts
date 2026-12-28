import { authenticated, error, readJson } from "@/server/http/api";
import { applications } from "@/server/applications";
import { prisma } from "@/server/db/prisma";
import { create, edit, identity } from "@/features/applications/model";

export function GET(request: Request) {
  return authenticated(request, async userId => Response.json(await applications(userId)));
}

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, create, 128 * 1024);
    if (body instanceof Response) return body;
    const { submission, ...data } = body;
    if (submission && !await prisma.resume.findFirst({ where: { userId, ...submission }, select: { id: true } })) {
      return error(409, "Résumé changed or unavailable. Reload to select the submitted version.");
    }
    const row = await prisma.application.create({
      data: { ...data, userId, resumeId: submission?.id, submitted: submission?.version }, select: { id: true },
    });
    return Response.json(row, { status: 201 });
  });
}

export function PUT(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, edit, 128 * 1024);
    if (body instanceof Response) return body;
    const { id, version, submission, ...changes } = body;
    if (submission && !await prisma.resume.findFirst({ where: { userId, ...submission }, select: { id: true } })) {
      return error(409, "Résumé changed or unavailable. Reload to select the submitted version.");
    }
    // A submission is write-once, even if the linked résumé has since been deleted.
    const result = await prisma.application.updateMany({
      where: { id, version, userId, ...(submission || changes.status === "Saved" ? { submitted: null } : {}) },
      data: { ...changes, version: { increment: 1 },
        ...(submission && { resumeId: submission.id, submitted: submission.version }) },
    });
    return result.count ? new Response(null, { status: 204 }) : error(409, "Application unavailable or changed. Reload and retry.");
  });
}

export function DELETE(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, identity, 2048);
    if (body instanceof Response) return body;
    const result = await prisma.application.deleteMany({ where: { ...body, userId } });
    return result.count ? new Response(null, { status: 204 }) : error(409, "Application unavailable or changed. Reload and retry.");
  });
}
