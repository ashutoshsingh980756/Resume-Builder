"use client";

import { AlertCircle, ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { authPath } from "../auth-paths";
import {
  labels, needsConfirmation, needsEmail, readFields, validate,
  type FieldName, type Errors, type PasswordMode,
} from "../password-form";
import { submitPassword } from "../submit-password";
import Field from "./AuthField";

type Props = {
  mode: PasswordMode;
  enabled: boolean;
  setupAction?: (password: string) => Promise<string>;
  destination?: string;
  token?: string;
  setupHint?: string;
  local?: boolean;
  canRecover?: boolean;
};

export default function PasswordForm({
  setupAction, mode, enabled, token, setupHint, local, canRecover, destination = "/dashboard",
}: Props) {
  function formErrors(form?: HTMLFormElement) {
    return validate(mode, readFields(new FormData(form)));
  }

  const [errors, setErrors] = useState<Errors>(() => formErrors());
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const fieldError = (field: FieldName) => touched[field] ? errors[field] : undefined;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const newPassword = needsConfirmation(mode);

  function update(event: FormEvent<HTMLFormElement>) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type === "checkbox") return;
    setTouched(previous => ({ ...previous, [target.name]: true }));
    setErrors(formErrors(event.currentTarget));
    if (event.type === "change") {
      setError("");
      setMessage("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !enabled) return;
    const form = event.currentTarget;
    const fields = readFields(new FormData(form));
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
      const result = await submitPassword({ mode, fields, destination, local, setupAction, token });
      if ("error" in result) return setError(result.error);
      if ("redirect" in result) return window.location.replace(result.redirect);
      if ("reload" in result) return window.location.reload();

      if (mode === "register") {
        form.reset();
        setTouched({});
        setErrors(formErrors(form));
      }
      setMessage(result.message);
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
      {needsEmail(mode) && <Field name="email" error={fieldError("email")} />}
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
