import "server-only";
import { prisma } from "../db/prisma";

export async function accountProviders(userId: string) {
  const accounts = await prisma.account.findMany({ where: { userId }, select: { providerId: true } });
  return new Set(accounts.map(account => account.providerId));
}
