"use client";

import { Button } from "@/components/ui/Action";
import { useRef, useState } from "react";
import { changedSections } from "../revisionSummary";
import type { Draft, SavedResume } from "../schema";
import ResumeViewer from "./ResumeViewer";

type Revision = Draft & { version: number; savedAt: string };
type Props = { id: string; version: number; disabled?: boolean; owner: string };

export default function RevisionHistory({ id, version, owner, disabled }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [latest, setLatest] = useState<SavedResume>();
  const [rows, setRows] = useState<Revision[]>([]);
  const [selected, select] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const current = rows[selected];
  const newer = selected === 0 ? latest : rows[selected - 1];
  const url = "/api/resumes/" + id;
  const headers = { "X-Editor-Account": owner, "Content-Type": "application/json" };

  async function open() {
    setLatest(undefined);
    setRows([]);
    select(0);
    setBusy(true);
    setMessage("Loading history…");
    dialog.current?.showModal();
    try {
      const [response, saved] = await Promise.all([
        fetch(url + "/history", { headers }), fetch(url, { headers }),
      ]);
      if (!response.ok || !saved.ok) throw new Error();
      const snapshot: SavedResume = await saved.json();
      if (snapshot.version !== version) {
        setMessage("A newer version exists. Reload to review it before restoring.");
        return;
      }
      setLatest(snapshot);
      const list: Revision[] = await response.json();
      if (list.length && list[0].version !== version - 1) {
        setMessage("Another save arrived. Reload before restoring.");
        return;
      }
      setRows(list);
      setMessage(list.length ? "" : "No previous versions yet.");
    } catch {
      setMessage("Unable to load previous versions.");
    } finally {
      setBusy(false);
    }
  }

  async function restore() {
    if (!current || !window.confirm(`Restore version ${current.version} as a new save? Your current version will remain in history. Only the last 20 previous versions are kept.`)) return;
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
      <button type="button" disabled={disabled} className="min-h-11 disabled:text-muted" onClick={open}>Version history</button>
      <dialog ref={dialog} aria-label="Version history" onCancel={event => { if (busy) event.preventDefault(); }}
        className="m-auto max-h-[90dvh] w-[calc(100%-1rem)] max-w-4xl overflow-auto rounded-xl p-4 backdrop:bg-black/40">
        <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-3 border-b border-line bg-surface pb-3">
          <h2 className="mr-auto text-lg font-semibold">Version history</h2>
          <Button variant="quiet" disabled={busy} onClick={() => dialog.current?.close()}>Close</Button>
          <p className="w-full text-sm text-muted">Current version {version} · Up to 20 previous saves</p>
          {current && <>
            <select aria-label="Previous version" value={selected} disabled={busy}
              onChange={event => select(Number(event.target.value))} className="field-control max-w-full sm:w-auto">
              {rows.map((row, index) => (
                <option value={index} key={row.version}>v{row.version} · {new Date(row.savedAt).toLocaleString()}</option>
              ))}
            </select>
            <Button disabled={busy} onClick={restore}>
              Restore version
            </Button>
          </>}

        </div>
        <p role="status">{message}</p>
        {current && <>
          <h3 className="break-words font-semibold">{current.title} · Version {current.version}</h3>
          {newer && <p className="my-3 text-sm text-muted">{changedSections(current, newer)}</p>}
          <div className="@container [overflow-wrap:anywhere]">
            <ResumeViewer template={current.templateId} data={current.content} />
          </div>
        </>}
      </dialog>
    </>
  );
}
