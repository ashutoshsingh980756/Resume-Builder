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
  if (local && code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
    return "This email is already registered. Sign in instead.";
  }
  if (code === "EMAIL_NOT_VERIFIED") return "Verify your email first. Check your inbox for a new link.";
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
      if (error) return { error: authError(error.code, local) };
      if (data?.token) return { redirect: destination };
      if (local) return { message: "Account created. Sign in to continue." };
      return { message: "If this address is available, check your email for a verification link. Already registered? Sign in with your original method." };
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
      return { redirect: authPath("/login", destination) };
    }
    case "setup": {
      if (!setupAction) return { error: "Password setup is unavailable." };
      const error = await setupAction(password);
      if (error) return { error };
      return { reload: true };
    }
  }
}
