"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Action";

export default function Downloads({ owner, id, version, title }: {
  owner: string; id: string; version: number; title: string;
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function download(format: "pdf" | "docx") {
    setBusy(true);
    setMessage("Preparing " + format.toUpperCase() + "…");
    try {
      const res = await fetch("/api/export", { method: "POST", headers: {
        "X-Editor-Account": owner, "Content-Type": "application/json",
      }, body: JSON.stringify({ id, version, format }) });
      if (res.status === 409) return setMessage("Reload the latest version before downloading.");
      if (!res.ok || !res.headers.get("content-disposition")?.startsWith("attachment")) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await res.blob());
      link.download = (title.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "Resume") + "." + format;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      setMessage("");
    } catch { setMessage("Download failed. Retry or choose Print to save a PDF."); }
    finally { setBusy(false); }
  }
  return <>
    <Button variant="secondary" disabled={busy} onClick={() => download("pdf")}>Download PDF</Button>
    <Button variant="secondary" disabled={busy} onClick={() => download("docx")}>Download DOCX</Button>
    <span role="status" className="text-muted">{message}</span>
  </>;
}
