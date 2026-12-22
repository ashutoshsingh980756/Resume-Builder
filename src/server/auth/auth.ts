import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { minPasswordLength, maxPasswordLength } from "../../features/auth/password-policy";
import { prisma } from "../db/prisma";
import { mailConfigured, sendAuthEmail } from "./auth-email";
import { authEnv, localPasswordAuth, trustedOrigins } from "../../config/env.server";

export { localPasswordAuth };
export const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

function configureAuth() {
  if (!authEnv) return null;
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
  const origin = new URL(authEnv.BETTER_AUTH_URL);
  return betterAuth({
    baseURL: origin.origin,
    trustedOrigins: trustedOrigins(),
    secret: authEnv.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, { provider: "postgresql" }),
    socialProviders: clientId && clientSecret ? { google: { clientId, clientSecret } } : {},
    emailAndPassword: {
      enabled: localPasswordAuth || mailConfigured || googleConfigured,
      disableSignUp: !localPasswordAuth && !mailConfigured,
      requireEmailVerification: !localPasswordAuth,
      autoSignIn: localPasswordAuth,
      minPasswordLength,
      maxPasswordLength,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 1800,
      sendResetPassword: mailConfigured ? async ({ user, url }) => {
        const credential = await prisma.account.findFirst({
          where: { userId: user.id, providerId: "credential" },
          select: { id: true },
        });
        if (credential) await sendAuthEmail(user.email, "Reset your Resume Builder password", url);
      } : undefined,
    },
    emailVerification: mailConfigured && !localPasswordAuth ? {
      expiresIn: 1800,
      sendOnSignUp: true,
      sendOnSignIn: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendAuthEmail(user.email, "Verify your Resume Builder email", url);
      },
    } : undefined,
    account: {
      accountLinking: {
        enabled: true,
        disableImplicitLinking: true,
        allowDifferentEmails: false,
      },
      encryptOAuthTokens: true,
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user, context) => {
            if (!user.emailVerified && context?.path !== "/sign-up/email") return false;
            const name = user.name.trim();
            return name ? { data: { ...user, name } } : false;
          },
        },
      },
    },
    session: { expiresIn: 60 * 60 * 12, disableSessionRefresh: true },
    onAPIError: { errorURL: new URL("/login?failed=1", origin).href },
  });
}

export const auth = configureAuth();
