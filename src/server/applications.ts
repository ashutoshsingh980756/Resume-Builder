import "server-only";
import { prisma } from "./db/prisma";

import { fields } from "@/features/applications/model";

export async function applications(userId: string) {
  const rows = await prisma.application.findMany({
    where: { userId }, orderBy: { updatedAt: "desc" },
    select: {
      id: true, version: true, company: true, role: true, description: true, status: true,
      notes: true, reminder: true, letter: true, letterFont: true,
      submitted: true, resumeId: true, resume: { select: { title: true, version: true } },
    },
  });
  return rows.map(row => ({ ...row, status: row.status === "Saved" ? "Saved" as const : fields.shape.status.parse(row.status), letterFont: fields.shape.letterFont.parse(row.letterFont) }));
}

export function interviewingCount(userId: string) {
  return prisma.application.count({ where: { userId, status: "Interviewing" } });
}

export async function upcomingReminders(userId: string) {
  return prisma.application.findMany({
    where: { userId, reminder: { gte: new Date().toISOString() } },
    select: { id: true, company: true, role: true, reminder: true },
    orderBy: [{ reminder: "asc" }, { id: "asc" }],
    take: 3,
  });
}
