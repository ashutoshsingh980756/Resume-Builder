"use client";

import { useState } from "react";
import { authClient } from "@/features/auth/auth-client";

export default function LogoutButton() {
  const [error, setError] = useState(false);

  async function logout() {
    try {
      const result = await authClient.signOut();
      if (!result.error) {
        try {
          for (const key of Object.keys(sessionStorage)) {
            if (key.startsWith("resume:")) sessionStorage.removeItem(key);
          }
        } catch { /* Storage may be disabled. */ }
        window.location.replace("/login");
        return;
      }
    } catch {
      // Keep the session visible if revocation failed.
    }
    setError(true);
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="hover:underline cursor-pointer"
    >
      {error ? "Sign out failed. Retry" : "Sign out"}
    </button>
  );
}
