"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { minPasswordLength, maxPasswordLength } from "@/lib/password-policy";
import { z } from "zod";
import Link from "next/link";
import { type FormEvent, useId, useState } from "react";
import { authPath } from "@/lib/auth-paths";
import { authClient } from "@/lib/auth-client";

const originError = "This address isn’t configured for sign-in. Open the app at http://localhost:3000 on the development computer.";

const labels = {
  register: "Create account",
  login: "Sign in",
  forgot: "Send reset link",
  reset: "Update password",
  setup: "Set password",
};

type Props = { setupAction?: (password: string) => Promise<string>; destination?: string; mode: keyof typeof labels; enabled: boolean; token?: string; setupHint?: string; local?: boolean; canRecover?: boolean };
const input = "mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-base font-normal text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:ring-4";

const neutral = "border-slate-300 focus:border-indigo-600 focus:ring-indigo-100";
type FieldName = "name" | "email" | "password" | "confirm";
type Errors = Partial<Record<FieldName, string>>;

function validate(mode: Props["mode"], fields: FormData): Errors {
  const errors: Errors = {};
  const email = String(fields.get("email") ?? "").trim();
  const password = String(fields.get("password") ?? "");
  if (mode === "register" && !String(fields.get("name") ?? "").trim()) {
    errors.name = "Enter your full name.";
  }
  if (mode !== "reset" && mode !== "setup" && !emailSchema.safeParse(email).success) {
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
  if (mode === "register" || mode === "reset" || mode === "setup") {
    if (!fields.get("confirm")) errors.confirm = "Confirm your password.";
    else if (fields.get("confirm") !== password) errors.confirm = "Passwords do not match.";
  }
  return errors;
}

const emailSchema = z.email();
const fieldLabels = {
  name: "Full name",
  email: "Email address",
  password: "Password",
  confirm: "Confirm password",
};

function Field({ name, error, newPassword, matched }: {
  name: FieldName;
  error?: string;
  newPassword?: boolean;
  matched?: boolean;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const secret = name === "password" || name === "confirm";
  const hint = newPassword && name === "password";
  const border = error ? "border-rose-500 focus:ring-rose-100"
    : matched ? "border-emerald-500 focus:ring-emerald-100" : neutral;
  const type = secret && !visible ? "password" : name === "email" ? "email" : "text";
  const autoComplete = secret ? (newPassword ? "new-password" : "current-password")
    : name === "email" ? "username" : "name";

  return (
    <div>
      <label className="font-medium" htmlFor={id}>{fieldLabels[name]}</label>
      <div className="relative">
        <input
          id={id}
          className={`${input} ${border} ${secret ? "pr-12" : ""}`}
          type={type}
          name={name}
          placeholder={name === "name" ? "Your full name" : name === "email" ? "you@example.com" : undefined}
          autoComplete={autoComplete}
          minLength={newPassword ? minPasswordLength : undefined}
          maxLength={newPassword ? maxPasswordLength : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={`${id}-hint`}
          required
        />
        {secret && (
          <button
            type="button"
            aria-label={`${visible ? "Hide" : "Show"} ${name === "confirm" ? "password confirmation" : "password"}`}
            aria-controls={id}
            onClick={() => setVisible(value => !value)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-gray-600 hover:text-blue-700 focus-visible:outline-blue-600"
          >
            <Icon size={19} aria-hidden="true" />
          </button>
        )}
      </div>
      <div id={`${id}-hint`} aria-live="polite" className="text-xs">
        {error ? (
          <span className="mt-1.5 flex items-center gap-1.5 font-medium text-rose-700">
            <AlertCircle size={15} aria-hidden="true" />{error}
          </span>
        ) : matched ? (
          <span className="mt-1.5 flex items-center gap-1.5 font-medium text-emerald-700">
            <CheckCircle2 size={15} aria-hidden="true" />Passwords match.
          </span>
        ) : hint && (
          <span className="mt-1.5 block text-gray-600">Use {minPasswordLength} to {maxPasswordLength} characters.</span>
        )}
      </div>
    </div>
  );
}

export default function PasswordForm({ setupAction, mode, enabled, token, setupHint, local, canRecover, destination = "/dashboard" }: Props) {
  const [errors, setErrors] = useState<Errors>(() => validate(mode, new FormData()));
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const fieldError = (field: FieldName) => touched[field] ? errors[field] : undefined;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const newPassword = mode === "register" || mode === "reset" || mode === "setup";

  function update(event: FormEvent<HTMLFormElement>) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type === "checkbox") return;
    setTouched(previous => ({ ...previous, [target.name]: true }));
    setErrors(validate(mode, new FormData(event.currentTarget)));
    if (event.type === "change") {
      setError("");
      setMessage("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !enabled) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const name = String(fields.get("name") ?? "").trim();
    setError("");
    setMessage("");
    const problems = validate(mode, fields);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) {
      setTouched({ name: true, email: true, password: true, confirm: true });
      form.querySelector<HTMLInputElement>(`input[name="${first}"]`)?.focus();
      return;
    }

    setPending(true);
    try {
      if (mode === "setup" && setupAction) {
        const failure = await setupAction(password);
        if (failure) return setError(failure);
        window.location.reload();
      } else if (mode === "login") {
        const { error } = await authClient.signIn.email({
          email, password, callbackURL: destination, rememberMe: fields.has("remember"),
        });
        if (!error) {
          window.location.replace(destination);
          return;
        }
        if (local && error.code === "INVALID_ORIGIN") return setError(originError);
        setError(error.code === "EMAIL_NOT_VERIFIED"
          ? "Verify your email first. Check your inbox for a new link."
          : "Sign-in failed. Check your email and password or try again later.");
      } else if (mode === "register") {
        const { data, error } = await authClient.signUp.email({
          name, email, password, callbackURL: local ? destination : authPath("/login?verified=1", destination),
        });
        if (error) {
          if (local && error.code === "INVALID_ORIGIN") return setError(originError);
          if (local && error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
            return setError("This email is already registered. Sign in instead.");
          }
          throw new Error();
        }
        if (data?.token) {
          window.location.replace(destination);
          return;
        }
        if (local) return setMessage("Account created. Sign in to continue.");
        form.reset();
        setTouched({});
        setErrors(validate(mode, new FormData()));
        setMessage("If this address is available, check your email for a verification link. Already registered? Sign in with your original method.");
      } else if (mode === "forgot") {
        const { error } = await authClient.requestPasswordReset({
          email, redirectTo: authPath("/reset-password", destination),
        });
        if (error) throw new Error();
        setMessage("If you have a password account, check your email for a reset link.");
      } else if (token) {
        const { error } = await authClient.resetPassword({ token, newPassword: password });
        if (error) return setError("Reset failed. Request a new link and try again.");
        window.location.replace(authPath("/login", destination));
      }
    } catch {
      setError("We couldn't complete this request. Please try again later.");
    } finally {
      setPending(false);
    }
  }

  if (mode === "reset" && !token) {
    return <Link className="text-blue-700" href={authPath("/forgot-password", destination)}>Request a new link</Link>;
  }

  return (
    <form method="post" noValidate onSubmit={submit} onChange={update} onBlur={update} className="mt-6 space-y-4 text-left text-sm text-gray-800">
      {!enabled && (
        <div role="status" className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
          <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{mode === "register" ? "Email registration is unavailable" : "Email authentication is unavailable"}</p>
            <p className="mt-1 break-words text-xs leading-5">{setupHint || "Please try again later."}</p>
          </div>
        </div>
      )}
      {mode === "register" && <Field name="name" error={fieldError("name")} />}
      {mode !== "reset" && mode !== "setup" && <Field name="email" error={fieldError("email")} />}
      {mode !== "forgot" && <Field name="password" newPassword={newPassword} error={fieldError("password")} />}
      {newPassword && (
        <Field name="confirm" newPassword error={fieldError("confirm")}
          matched={!errors.password && !errors.confirm} />
      )}
      {mode === "login" && (
        <div className="flex flex-wrap justify-between gap-2">
          <label><input type="checkbox" name="remember" /> Remember me</label>
          {canRecover && <Link className="text-blue-700 hover:underline" href={authPath("/forgot-password", destination)}>Forgot password?</Link>}
        </div>
      )}
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">{error}</p>}
      {message && <p role="status" className="text-green-800">{message}</p>}
      <button type="submit" disabled={!enabled || pending || Object.keys(errors).length > 0}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-base font-semibold text-white shadow-sm transition enabled:cursor-pointer enabled:hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 disabled:shadow-none">
        {pending ? <><LoaderCircle className="animate-spin" size={18} /> Please wait…</> : (
          <>{labels[mode]} <ArrowRight size={18} aria-hidden="true" /></>
        )}
      </button>
    </form>
  );
}
