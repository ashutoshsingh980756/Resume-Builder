import { authPath, cvDestination } from "@/features/auth/auth-paths";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, googleConfigured, localPasswordAuth } from "@/server/auth/auth";
import { currentUser } from "@/server/auth/session";
import { mailConfigured } from "@/server/auth/auth-email";
import PasswordForm from "./PasswordForm";
import GoogleButton from "./GoogleButton";

export type AuthPageProps = {
  searchParams: Promise<{ next?: string; failed?: string; error?: string; token?: string; verified?: string; reset?: string }>;
};

export default async function AuthPage({
  searchParams,
  mode = "login",
}: AuthPageProps & { mode?: "login" | "register" | "forgot" | "reset" }) {
  const { failed, error, token, verified, reset, next } = await searchParams;
  const destination = cvDestination(next);
  if (await currentUser()) redirect(destination);
  const needsLink = error === "account_not_linked";
  const register = mode === "register";
  const recovery = mode === "forgot" || mode === "reset";
  const expired = mode === "reset" && (!token || Boolean(error));
  const googleFirst = googleConfigured && !localPasswordAuth && !mailConfigured;
  const needsMail = recovery || (!localPasswordAuth && (register || !googleConfigured));
  const missing = process.env.NODE_ENV === "development" ? [
    !process.env.DATABASE_URL && "DATABASE_URL",
    !process.env.BETTER_AUTH_URL && "BETTER_AUTH_URL",
    (process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32 && "BETTER_AUTH_SECRET (32+ characters)",
    needsMail && !process.env.RESEND_API_KEY && "RESEND_API_KEY",
    needsMail && !process.env.EMAIL_FROM && "EMAIL_FROM",
  ].filter(Boolean) : [];
  const setupHint = missing.length
    ? `Set ${missing.join(", ")} in .env.local and restart the development server.`
    : undefined;
  const titles = {
    login: "Welcome back",
    register: "Create your account",
    forgot: "Forgot your password?",
    reset: expired ? "Request a fresh reset link" : "Choose a new password",
  };

  return (
    <div className="flex justify-center px-4 py-10">
      <section className="w-full max-w-sm py-3 text-center sm:py-8">
        <h1 className="page-title">
          {titles[mode]}
        </h1>
        {!recovery && destination !== "/dashboard" && (
          <p className="mt-2 text-sm text-slate-600">
            {register ? "Create an account" : "Sign in or register"} to {destination === "/settings" ? "manage your account" : destination === "/upload" ? "import your résumé" : "continue to your résumé"}.
          </p>
        )}
        {mode === "forgot" && <p className="mt-3 text-sm text-muted">Enter the email you use to sign in. Reset links expire after 30 minutes.</p>}
        {reset === "1" && mode === "login" && !error && <p role="status" className="mt-3 text-success">Password updated. Sign in again with your new password.</p>}
        {expired && <p role="alert" className="my-4 text-muted">This reset link is missing or has expired.</p>}
        {verified === "1" && !error && <p role="status">Email verified. Sign in to continue.</p>}
        {needsLink && (
          <p role="alert" className="mt-4 rounded-xl bg-brand-soft p-4 text-left text-sm text-ink">
            To link Google, sign in with your password, then
            select <strong>Connect Google</strong> in Settings and choose the same email.
          </p>
        )}
        {error && !expired && !needsLink && !failed && <p role="alert">This link is invalid or expired. Please try again.</p>}
        {googleFirst && !recovery && (
          <p className="mt-3 text-sm text-gray-600">
            {register ? "Continue with Google to verify your email. Then set a password in Settings." : "No password yet? Sign in with Google, then set one in Settings."}
          </p>
        )}
        {!(googleFirst && register) && <PasswordForm
          destination={destination}
          setupHint={setupHint}
          mode={mode}
          token={expired ? undefined : token}
          local={localPasswordAuth}
          canRecover={mailConfigured}
          enabled={Boolean(auth && (!needsMail || mailConfigured))}
        />}
        {!recovery && (
          <>
            {googleFirst && register ? <div className="mt-5" /> : <div className="my-5 flex items-center gap-3 text-sm text-gray-500">
              <hr className="flex-1" /> or <hr className="flex-1" />
            </div>}
            <GoogleButton destination={destination} enabled={Boolean(auth && googleConfigured)} failed={Boolean(failed) && !needsLink} />
          </>
        )}
        <Link className="mt-6 block text-sm font-medium text-brand-hover hover:underline"
          href={authPath(recovery || register ? "/login" : "/register", destination)}>
          {recovery ? "Back to login" : register ? "Already registered? Sign in" : "New here? Create an account"}
        </Link>
      </section>
    </div>
  );
}
