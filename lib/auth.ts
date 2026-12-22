import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { minPasswordLength, maxPasswordLength } from "./password-policy";
import { prisma } from "./prisma";

import { mailConfigured, sendAuthEmail } from "./auth-email";

// Only the project-owned development database can skip email verification.
export const localPasswordAuth =
  process.env.NODE_ENV === "development" &&
  process.env.LOCAL_PASSWORD_AUTH === "true" &&
  process.env.DATABASE_URL ===
    `postgresql://resume_admin@localhost:55439/resume_builder?host=${process.cwd()}/.local-db` &&
  !!process.env.BETTER_AUTH_URL &&
  ["localhost", "127.0.0.1"].includes(new URL(process.env.BETTER_AUTH_URL).hostname);

export const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

function configureAuth() {
  const {
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: clientSecret,
    BETTER_AUTH_SECRET: secret,
    BETTER_AUTH_URL: baseURL,
    DATABASE_URL,
  } = process.env;

  if (!secret || secret.length < 32 || !baseURL || !DATABASE_URL) {
    return null;
  }
  const origin = new URL(baseURL);
  if (origin.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(origin.hostname)) {
    throw new Error("Google sign-in requires HTTPS outside local development");
  }

  // Keep the extra origin specific to the developer's local database and port.
  const localOrigin = localPasswordAuth && process.env.LOCAL_AUTH_ORIGIN
    ? new URL(process.env.LOCAL_AUTH_ORIGIN)
    : null;

  return betterAuth({
    baseURL: origin.origin,
    trustedOrigins: localOrigin && localOrigin.port === origin.port && localOrigin.protocol === origin.protocol
      ? [localOrigin.origin]
      : [],
    secret,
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
