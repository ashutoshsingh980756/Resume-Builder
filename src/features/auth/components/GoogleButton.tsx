"use client";

import { useState } from "react";
import { authPath } from "@/features/auth/auth-paths";
import { authClient } from "@/features/auth/auth-client";

export default function GoogleButton({ failed, enabled, linkEmail, destination = "/dashboard" }: {
  destination?: string;
  failed: boolean;
  enabled: boolean;
  linkEmail?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(failed);

  async function signIn() {
    setPending(true);
    setError(false);
    try {
      const result = linkEmail
        ? await authClient.linkSocial({
            provider: "google",
            loginHint: linkEmail,
            callbackURL: "/dashboard",
            errorCallbackURL: "/dashboard?linkFailed=1",
          })
        : await authClient.signIn.social({
            provider: "google",
            callbackURL: destination,
            errorCallbackURL: authPath("/login?failed=1", destination),
          });
      if (result.data?.url) return;
    } catch {
      // Never display raw provider errors or credentials.
    }
    setError(true);
    setPending(false);
  }

  return (
    <>
      <button
        type="button"
        disabled={pending || !enabled}
        onClick={signIn}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 font-medium text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-60"
      >
        {pending ? "Connecting to Google…" : linkEmail ? "Connect Google" : "Continue with Google"}
      </button>
      {!enabled && <p className="mt-2 text-sm text-gray-600">Google sign-in is unavailable.</p>}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {linkEmail
            ? "Google wasn’t connected. Choose the Google account with the same email and try again."
            : "Google sign-in didn’t finish. Please try again."}
        </p>
      )}
    </>
  );
}
