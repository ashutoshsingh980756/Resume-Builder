import "server-only";
import { redirect } from "next/navigation";
import { authPath } from "@/features/auth/auth-paths";
import { headers } from "next/headers";
import { cache } from "react";
import { auth, localPasswordAuth } from "./auth";

export const currentUser = cache(async () => {
  const requestHeaders = await headers();
  if (!auth) return null;
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) return null;
  return localPasswordAuth || session.user.emailVerified ? session.user : null;
});

export async function requireUser(destination: string) {
  const user = await currentUser();
  if (!user) redirect(authPath("/login", destination));
  return user;
}
