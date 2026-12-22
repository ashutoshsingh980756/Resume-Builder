"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteResume({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    if (!window.confirm(`Permanently delete “${title}”?`)) return;
    setBusy(true);
    setFailed(false);
    try {
      const result = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
      if (!result.ok) throw new Error();
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button disabled={busy} onClick={remove} className="cursor-pointer text-red-700">Delete</button>
      {failed && <span role="alert">Could not delete. Try again.</span>}
    </>
  );
}
