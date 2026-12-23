import { auth } from "./auth";
import { prisma } from "../db/prisma";
import { minPasswordLength, maxPasswordLength } from "../../features/auth/password-policy";

export async function addGooglePassword(headers: Headers, password: string) {
  if (typeof password !== "string" || password.length < minPasswordLength || password.length > maxPasswordLength) {
    return `Use ${minPasswordLength} to ${maxPasswordLength} characters.`;
  }
  const session = await auth?.api.getSession({ headers });
  if (!auth || !session?.user.emailVerified ||
      Date.now() - session.session.createdAt.getTime() > 15 * 60_000) {
    return "Sign out and sign in with Google again before setting a password.";
  }
  const google = await prisma.account.findFirst({
    where: { userId: session.user.id, providerId: "google" },
    select: { id: true },
  });
  if (!google) return "Connect Google before setting a password.";
  try {
    await auth.api.setPassword({ headers, body: { newPassword: password } });
    return "";
  } catch {
    return "Could not set a password. Refresh the dashboard and try again.";
  }
}
