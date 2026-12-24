import { randomBytes } from "node:crypto";
import { z } from "zod";
import { authenticated, error, readJson } from "@/server/http/api";
import { getResume } from "@/server/resume/repository";
import { prisma } from "@/server/db/prisma";
import { digest } from "@/server/publications";
import { choices, hasText, selectContent } from "@/features/sharing/selection";
import { resolveTemplate } from "@/features/resume/catalog";

const key = z.string().min(1).max(64);
const create = z.strictObject({
  resumeId: key, version: z.number().int().positive(), kind: z.enum(["private", "portfolio"]),
  selected: z.array(z.enum(choices)).min(1).max(choices.length), confirmed: z.literal(true),
});
const select = { id: true, version: true, kind: true };

export function GET(request: Request) {
  return authenticated(request, async userId => {
    const resumeId = new URL(request.url).searchParams.get("resumeId");
    if (!resumeId) return error(400, "Choose a résumé.");
    const rows = await prisma.publication.findMany({ where: { resumeId, resume: { userId } }, select });
    return Response.json(rows);
  });
}

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, create, 2048);
    if (body instanceof Response) return body;
    const { resumeId, kind, version, selected } = body;
    const draft = await getResume(userId, resumeId);
    if (!draft) return error(404, "Résumé unavailable.");
    if (draft.version !== version) return error(409, "Reload the latest version.");
    const content = selectContent(draft.content, selected);
    if (!hasText(content)) return error(400, "Select at least one filled section.");
    const token = kind === "private" ? randomBytes(32).toString("base64url") : null;
    const result = await prisma.publication.createManyAndReturn({
      data: [{ resumeId, kind, version, templateId: resolveTemplate(draft.templateId),
        content: JSON.parse(JSON.stringify(content)), tokenHash: token ? digest(token) : null }],
      select, skipDuplicates: true,
    });
    if (!result.length) return error(409, "An active link already exists. Reopen sharing to manage it.");
    return Response.json({ ...result[0], token }, { status: 201 });
  });
}

export function DELETE(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, z.strictObject({ id: key }), 1024);
    if (body instanceof Response) return body;
    const removed = await prisma.publication.deleteMany({ where: { id: body.id, resume: { userId } } });
    return removed.count ? new Response(null, { status: 204 }) : error(404, "Link unavailable.");
  });
}
