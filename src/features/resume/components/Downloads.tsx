"use client";
import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Action";

export default function Downloads({ owner, record, title, print }: {
  owner?: string; record: { id: string; version: number } | null; title: string; print: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function download(format: "pdf" | "docx") {
    if (!record || !owner || busy) return;
    const { id, version } = record;
    setBusy(true);
    setMessage("Preparing " + format.toUpperCase() + "…");
    try {
      const res = await fetch("/api/export", { method: "POST", signal: AbortSignal.timeout(65000), headers: {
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
      dialog.current?.close();
    } catch { setMessage("Download failed. Retry or choose Print to save a PDF."); }
    finally { setBusy(false); }
  }
  return <>
    <Button disabled={!record || !owner} onClick={() => {
      setMessage("");
      dialog.current?.showModal();
    }}><Download size={16} aria-hidden />Export</Button>
    <dialog ref={dialog} aria-label="Export résumé" onCancel={event => { if (busy) event.preventDefault(); }}
      className="m-auto w-[min(92vw,24rem)] rounded-xl bg-surface p-5 text-ink backdrop:bg-black/40">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Export résumé</h2>
        <Button variant="quiet" disabled={busy} onClick={() => dialog.current?.close()}>Close</Button>
      </div>
      <p className="mb-4 break-words text-sm text-muted">{title} · Version {record?.version}</p>
      <div className="grid gap-2">
        <Button disabled={busy} onClick={() => download("pdf")}>Download PDF</Button>
        <Button variant="secondary" disabled={busy} onClick={() => download("docx")}>Download DOCX</Button>
        <Button variant="secondary" disabled={busy} onClick={() => { dialog.current?.close(); print(); }}>Print</Button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted">{message}</p>
    </dialog>
  </>;
}
