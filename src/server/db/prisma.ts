import { PrismaClient } from "@prisma/client";

const globalDb = globalThis as typeof globalThis & { prisma?: PrismaClient; prismaUrl?: string };

const url = process.env.DATABASE_URL;
export const prisma = globalDb.prisma && globalDb.prismaUrl === url
  ? globalDb.prisma
  : new PrismaClient({ datasourceUrl: url });
if (process.env.NODE_ENV !== "production") {
  globalDb.prisma = prisma;
  globalDb.prismaUrl = url;
}
