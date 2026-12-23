import "server-only";
import { prisma } from "../db/prisma";
import { resolveTemplate } from "@/features/resume/catalog";
import { contentSchema, type Draft, type SavedResume } from "@/features/resume/schema";

const identity = { id: true, version: true } as const;

export function listResumes(userId: string) {
  return prisma.resume.findMany({
    where: { userId },
    select: { id: true, title: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getResume(userId: string, id: string): Promise<SavedResume | null> {
  const row = await prisma.resume.findUnique({
    where: { id, userId },
    select: { ...identity, title: true, templateId: true, content: true },
  });
  if (!row) return null;
  return { ...row, templateId: resolveTemplate(row.templateId), content: contentSchema.parse(row.content) };
}

export async function createResume(userId: string, draft: Draft, creationKey?: string) {
  if (creationKey) {
    // A lost POST response must not turn the next attempt into a second draft.
    const inserted = await prisma.resume.createMany({
      data: [{ ...draft, userId, creationKey }], skipDuplicates: true,
    });
    const row = await prisma.resume.findUniqueOrThrow({
      where: { userId_creationKey: { userId, creationKey } }, select: identity,
    });
    return { ...row, replay: !inserted.count };
  }
  return prisma.resume.create({ data: { ...draft, userId }, select: identity });
}

export async function updateResume(userId: string, id: string, version: number, draft: Draft) {
  const result = await prisma.resume.updateMany({
    where: { id, userId, version },
    data: { ...draft, version: { increment: 1 } },
  });
  if (result.count) return "saved";
  const owned = await prisma.resume.findUnique({ where: { id, userId }, select: identity });
  return owned ? "conflict" : "missing";
}

export async function deleteResume(userId: string, id: string) {
  return (await prisma.resume.deleteMany({ where: { id, userId } })).count === 1;
}
