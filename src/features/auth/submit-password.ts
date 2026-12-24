import { authClient } from "./auth-client";
import { authPath } from "./auth-paths";
import type { PasswordFields, PasswordMode } from "./password-form";

type Request = {
  mode: PasswordMode;
  fields: PasswordFields;
  destination: string;
  local?: boolean;
  token?: string;
  setupAction?: (password: string) => Promise<string>;
};

type Result = { error: string } | { message: string } | { redirect: string } | { reload: true };

function authError(code?: string, local?: boolean) {
  if (local && code === "INVALID_ORIGIN") {
    return "This address isn’t configured for sign-in. Open the app at http://localhost:3000 on the development computer.";
  }
  if (code === "EMAIL_NOT_VERIFIED") return "Check your inbox for a verification link. Sign in again to request another.";
  return "Check your email and password or try again later.";
}

export async function submitPassword(request: Request): Promise<Result> {
  const { mode, fields, destination, local, token, setupAction } = request;
  const { name, email, password, rememberMe } = fields;

  switch (mode) {
    case "login": {
      const { error } = await authClient.signIn.email({ email, password, callbackURL: destination, rememberMe });
      if (error) return { error: authError(error.code, local) };
      return { redirect: destination };
    }
    case "register": {
      const callbackURL = local ? destination : authPath("/login?verified=1", destination);
      const { data, error } = await authClient.signUp.email({ name, email, password, callbackURL });
      if (error && error.code !== "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        return { error: authError(error.code, local) };
      }
      if (data?.token) return { redirect: destination };
      if (local) return { message: "Try signing in with your email and password." };
      return { message: "Check your inbox for a verification link. To request another, sign in with your email and password." };
    }
    case "forgot": {
      const redirectTo = authPath("/reset-password", destination);
      const { error } = await authClient.requestPasswordReset({ email, redirectTo });
      if (error) return { error: "Could not request a reset. Please try again later." };
      return { message: "If you have a password account, check your email for a reset link." };
    }
    case "reset": {
      if (!token) return { error: "Request a new password reset link." };
      const { error } = await authClient.resetPassword({ token, newPassword: password });
      if (error) return { error: "Reset failed. Request a new link and try again." };
      return { redirect: authPath("/login?reset=1", destination) };
    }
    case "setup": {
      if (!setupAction) return { error: "Password setup is unavailable." };
      const error = await setupAction(password);
      if (error) return { error };
      return { reload: true };
    }
  }
}
