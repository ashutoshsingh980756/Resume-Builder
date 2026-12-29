"use client";
import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Action";
import type { Draft } from "../schema";
import PdfReview from "../inspection/PdfReview";

export default function Downloads({ owner, record, draft, print, jump, tighten }: {
  owner?: string; record: { id: string; version: number } | null; draft: Draft; print: () => void;
  jump: (section: string) => void; tighten?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [file, setFile] = useState<Blob>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => () => pending.current?.abort(), []);

  function close() {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setFile(undefined);
    setMessage("");
    dialog.current?.close();
  }

  async function download(format: "pdf" | "docx", inspect = false) {
    if (!record || !owner || pending.current) return;
    const { id, version } = record;
    const request = new AbortController();
    pending.current = request;
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(65000)]);
    const headers = { "X-Editor-Account": owner, "Content-Type": "application/json" };
    setBusy(true);
    setMessage("Preparing " + format.toUpperCase() + "…");
    try {
      let blob = format === "pdf" ? file : undefined;
      if (blob) {
        const current = await fetch("/api/resumes/" + id, { headers, signal, cache: "no-store" });
        if (!current.ok || (await current.json()).version !== version) {
          setFile(undefined);
          return setMessage("Reload the latest version before downloading.");
        }
      } else {
        const res = await fetch("/api/export", { method: "POST", signal, headers,
          body: JSON.stringify({ id, version, format }) });
        if (res.status === 401 || res.status === 403) {
          return setMessage("Sign in to the account that owns this résumé and try again.");
        }
        if (res.status === 503) return setMessage("PDF export is busy. Retry shortly or download DOCX.");
        if (res.status === 409) {
          setFile(undefined);
          return setMessage("Reload the latest version before downloading.");
        }
        if (!res.ok || !res.headers.get("content-disposition")?.startsWith("attachment")) throw new Error();
        blob = await res.blob();
      }
      signal.throwIfAborted();
      if (inspect) {
        setFile(blob);
        return setMessage("");
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = (draft.title.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "Resume") + "." + format;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      close();
    } catch {
      if (!request.signal.aborted) setMessage(format === "pdf"
        ? "Download failed. Retry or choose Print to save a PDF."
        : "Word download failed. Retry or download the PDF instead.");
    } finally {
      if (pending.current === request) {
        pending.current = null;
        setBusy(false);
      }
    }
  }
  return <>
    <Button disabled={!record || !owner} onClick={() => dialog.current?.showModal()}><Download size={16} aria-hidden />Export</Button>
    <dialog ref={dialog} aria-label="Export résumé" onCancel={close}
      className={"m-auto max-h-[90dvh] overflow-auto rounded-xl bg-surface p-4 text-ink backdrop:bg-black/40 " +
        (file ? "w-[min(94vw,58rem)]" : "w-[min(92vw,24rem)]")}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Export résumé</h2>
        <Button variant="quiet" onClick={close}>Close</Button>
      </div>
      <p className="mb-4 break-words text-sm text-muted">{draft.title} · Version {record?.version}</p>
      <div className={"grid gap-2 " + (file ? "sm:grid-cols-3" : "")}>
        <Button disabled={busy} onClick={() => download("pdf")}>Download PDF</Button>
        {!file && <Button variant="secondary" disabled={busy} onClick={() => download("pdf", true)}>Check PDF</Button>}
        <Button variant="secondary" disabled={busy} onClick={() => download("docx")}>Download DOCX</Button>
        <Button variant="secondary" disabled={busy} onClick={() => { close(); print(); }}>Print</Button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted">{message}</p>
      {file && <PdfReview file={file} draft={draft} jump={section => { close(); jump(section); }}
        tighten={tighten && (() => { close(); tighten(); })} />}
    </dialog>
  </>;
}
