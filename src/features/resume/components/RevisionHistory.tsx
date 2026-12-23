"use client";

import { useRef, useState } from "react";
import type { Draft } from "../schema";
import ResumeViewer from "./ResumeViewer";

type Revision = Draft & { version: number; savedAt: string };
type Props = { id: string; version: number; owner: string };

export default function RevisionHistory({ id, version, owner }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<Revision[]>([]);
  const [selected, select] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = rows[selected];
  const url = "/api/resumes/" + id;
  const headers = { "X-Editor-Account": owner, "Content-Type": "application/json" };

  async function open() {
    setRows([]);
    select(0);
    setBusy(true);
    setMessage("Loading history…");
    dialog.current?.showModal();
    try {
      const response = await fetch(url + "/history", { headers });
      if (!response.ok) throw new Error();
      const list: Revision[] = await response.json();
      setRows(list);
      setMessage(list.length ? "" : "No previous versions yet.");
    } catch {
      setMessage("Unable to load previous versions.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    if (!current || !window.confirm("Restore this version as a new save?")) return;
    setBusy(true);
    const { title, templateId, content } = current;
    try {
      const response = await fetch(url, {
        method: "PUT", headers, body: JSON.stringify({ version, title, templateId, content }),
      });
      if (response.status === 409) {
        setMessage("A newer version exists. Reload to review it before restoring.");
        return;
      }
      if (!response.ok) throw new Error();
      window.location.reload();
    } catch {
      setMessage("Could not confirm restore. Reload to check your latest version.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" onClick={open}>Version history</button>
      <dialog ref={dialog} aria-label="Version history" onCancel={event => { if (busy) event.preventDefault(); }}
        className="m-auto max-h-[90vh] w-full max-w-4xl rounded-xl p-5 backdrop:bg-black/40">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="mr-auto text-lg font-semibold">Version history</h2>
          {current && <>
            <select aria-label="Previous version" value={selected} disabled={busy}
              onChange={event => select(Number(event.target.value))} className="max-w-full rounded border p-2">
              {rows.map((row, index) => (
                <option value={index} key={row.version}>v{row.version} · {new Date(row.savedAt).toLocaleString()}</option>
              ))}
            </select>
            <button disabled={busy} className="rounded bg-violet-700 px-4 py-2 text-white" onClick={restore}>
              Restore version
            </button>
          </>}
          <button disabled={busy} onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p role="status">{message}</p>
        {current && <>
          <h3 className="mb-3 break-words font-medium">{current.title}</h3>
          <ResumeViewer template={current.templateId} data={current.content} />
        </>}
      </dialog>
    </>
  );
}
