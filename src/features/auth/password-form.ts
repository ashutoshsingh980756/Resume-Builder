import { z } from "zod";
import { minPasswordLength, maxPasswordLength } from "./password-policy";

export const labels = {
  register: "Create account",
  login: "Sign in",
  forgot: "Send reset link",
  reset: "Update password",
  setup: "Set password",
};

export type PasswordMode = keyof typeof labels;
export type FieldName = "name" | "email" | "password" | "confirm";
export type Errors = Partial<Record<FieldName, string>>;

export function needsConfirmation(mode: PasswordMode) {
  return mode === "register" || mode === "reset" || mode === "setup";
}

export function needsEmail(mode: PasswordMode) {
  return mode !== "reset" && mode !== "setup";
}

export function readFields(fields: FormData) {
  return {
    name: String(fields.get("name") ?? "").trim(),
    email: String(fields.get("email") ?? "").trim(),
    password: String(fields.get("password") ?? ""),
    confirm: String(fields.get("confirm") ?? ""),
    rememberMe: fields.has("remember"),
  };
}

export type PasswordFields = ReturnType<typeof readFields>;

export function validate(mode: PasswordMode, fields: PasswordFields): Errors {
  const errors: Errors = {};
  const { name, email, password, confirm } = fields;
  if (mode === "register" && !name) {
    errors.name = "Enter your full name.";
  }
  if (needsEmail(mode) && !emailSchema.safeParse(email).success) {
    errors.email = email ? "Enter a valid email, like sam@example.com." : "Enter your email address.";
  }
  if (mode !== "forgot") {
    if (!password) errors.password = "Enter your password.";
    else if (password.length < minPasswordLength) {
      errors.password = `Use at least ${minPasswordLength} characters.`;
    } else if (mode !== "login" && password.length > maxPasswordLength) {
      errors.password = `Use at most ${maxPasswordLength} characters.`;
    }
  }
  if (needsConfirmation(mode)) {
    if (!confirm) errors.confirm = "Confirm your password.";
    else if (confirm !== password) errors.confirm = "Passwords do not match.";
  }
  return errors;
}

const emailSchema = z.email();
