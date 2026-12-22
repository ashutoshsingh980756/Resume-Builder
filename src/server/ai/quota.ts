import { prisma } from "../db/prisma";

export const hourlyLimit = 20;

// One row per user. Postgres serializes conflicting upserts across app instances.
export async function reserveGeneration(userId: string) {
  const count = await prisma.$executeRaw`
    INSERT INTO ai_quota ("userId", "windowStart", used)
    VALUES (${userId}, date_trunc('hour', now() AT TIME ZONE 'UTC'), 1)
    ON CONFLICT ("userId") DO UPDATE SET
      "windowStart" = EXCLUDED."windowStart",
      used = CASE WHEN ai_quota."windowStart" < EXCLUDED."windowStart"
                  THEN 1 ELSE ai_quota.used + 1 END
    WHERE ai_quota."windowStart" < EXCLUDED."windowStart"
       OR ai_quota.used < ${hourlyLimit}
  `;
  return count === 1;
}
