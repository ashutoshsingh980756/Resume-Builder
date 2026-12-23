import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import type { FieldName } from "../password-form";
import { minPasswordLength, maxPasswordLength } from "../password-policy";

const fieldLabels = {
  name: "Full name",
  email: "Email address",
  password: "Password",
  confirm: "Confirm password",
};

export default function Field({ name, error, newPassword, matched }: {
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

  const type = secret && !visible ? "password" : "text";
  const passwordHint = newPassword ? "new-password" : "current-password";
  const autoComplete = { name: "name", email: "username", password: passwordHint, confirm: passwordHint };
  const placeholders = { name: "Your full name", email: "you@example.com", password: "", confirm: "" };

  return (
    <div>
      <label className="field-label" htmlFor={id}>{fieldLabels[name]}</label>
      <div className="relative">
        <input
          id={id}
          className={`field-control ${matched ? "border-success" : ""} ${secret ? "pr-12" : ""}`}
          type={name === "email" ? "email" : type}
          name={name}
          placeholder={placeholders[name]}
          autoComplete={autoComplete[name]}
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
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-gray-600 hover:text-brand-hover focus-visible:outline-blue-600"
          >
            <Icon size={19} aria-hidden="true" />
          </button>
        )}
      </div>
      <div id={`${id}-hint`} aria-live="polite" className="text-xs">
        {error ? (
          <span className="mt-1.5 flex items-center gap-1.5 font-medium text-danger">
            <AlertCircle size={15} aria-hidden="true" />{error}
          </span>
        ) : matched ? (
          <span className="mt-1.5 flex items-center gap-1.5 font-medium text-success">
            <CheckCircle2 size={15} aria-hidden="true" />Passwords match.
          </span>
        ) : hint && (
          <span className="mt-1.5 block text-gray-600">Use {minPasswordLength} to {maxPasswordLength} characters.</span>
        )}
      </div>
    </div>
  );
}
