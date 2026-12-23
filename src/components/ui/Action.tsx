import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type Appearance = {
  variant?: "primary" | "secondary" | "quiet";
  className?: string;
};

const variants = {
  primary: "action-primary",
  secondary: "action-secondary",
  quiet: "action-quiet",
};

function actionClass({ variant = "primary", className = "" }: Appearance) {
  return `action ${variants[variant]} ${className}`.trim();
}

export function Button({ variant, className, type = "button", ...props }:
  Appearance & ComponentPropsWithoutRef<"button">) {
  return <button {...props} type={type} className={actionClass({ variant, className })} />;
}

export function ActionLink({ variant, className, ...props }:
  Appearance & ComponentPropsWithoutRef<typeof Link>) {
  return <Link {...props} className={actionClass({ variant, className })} />;
}
