import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "./db/prisma";
import { contentSchema } from "@/features/resume/schema";

export function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function readPublication(key: { kind: "private"; tokenHash: string } | { kind: "portfolio"; id: string }) {
  const row = await prisma.publication.findFirst({
    where: key, select: { content: true, templateId: true },
  });
  return row && { templateId: row.templateId, content: contentSchema.parse(row.content) };
}
