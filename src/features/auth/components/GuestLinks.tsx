"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authPath } from "@/features/auth/auth-paths";

export default function GuestLinks() {
  const next = useSearchParams().get("next");
  return (
    <>
      <Link href={authPath("/login", next)} className="hover:underline">Login</Link>
      <Link href={authPath("/register", next)} className="hover:underline">Register</Link>
    </>
  );
}
