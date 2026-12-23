"use client";

import { ActionLink } from "@/components/ui/Action";
import { useSearchParams } from "next/navigation";
import { authPath } from "@/features/auth/auth-paths";

export default function GuestLinks() {
  const next = useSearchParams().get("next");
  return (
    <>
      <ActionLink href={authPath("/login", next)} variant="quiet">Sign in</ActionLink>
      <ActionLink href={authPath("/register", next)}>Create account</ActionLink>
    </>
  );
}
