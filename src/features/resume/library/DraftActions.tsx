"use client";

import { Ellipsis, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ActionLink, Button } from "@/components/ui/Action";
import { mutateDraft, type Change, type DraftIdentity } from "./mutateDraft";

const RevisionHistory = dynamic(() => import("../components/RevisionHistory"));

export default function DraftActions({ title, refresh, ...draft }: DraftIdentity & {
  title: string;
  refresh: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const copyKey = useRef("");
  const [open, setOpen] = useState(false);
  const [rename, setRename] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(change: Change) {
    setError("");
    setBusy(true);
    try {
      const result = await mutateDraft(draft, change);
      if (result.status === 409) {
        setError("This résumé has changed. Reload the page before trying again.");
        return;
      }
      if (!result.ok) throw new Error();
      await refresh();
      copyKey.current = "";
      dialog.current?.close();
    } catch {
      setError("We couldn’t confirm the change. Reload to check the latest version.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="quiet" aria-haspopup="dialog" aria-label={`Actions for ${title}`} disabled={busy}
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
        <Ellipsis size={20} />
      </Button>
      <dialog ref={dialog} aria-label={`Actions for ${title}`}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl p-5 text-ink backdrop:bg-slate-950/30"
        onClose={event => {
          // Closing the nested version history must leave the actions dialog usable.
          if (event.target !== event.currentTarget) return;
          setOpen(false);
          setRename(false);
          setError("");
        }}>
        {open && <>
          <div className="mb-4 flex items-start justify-between gap-2">
            <h2 className="pt-2 font-semibold [overflow-wrap:anywhere]">{title}</h2>
            <Button variant="quiet" aria-label="Close actions" onClick={() => dialog.current?.close()}><X size={18} /></Button>
          </div>
          {rename ? (
            <form onSubmit={event => {
              event.preventDefault();
              const value = String(new FormData(event.currentTarget).get("title")).trim();
              if (value) run({ type: "rename", title: value });
              else setError("Enter a title.");
            }}>
              <label className="field-label">New title
                <input autoFocus className="field-control mt-2" name="title" required maxLength={120} defaultValue={title} />
              </label>
              <Button type="submit" className="mt-3" disabled={busy}>Save title</Button>
            </form>
          ) : (
            <fieldset disabled={busy} className="flex flex-col [&>button]:min-h-11 [&>button]:justify-start [&>button]:rounded-lg [&>button]:px-3 [&>button]:text-left [&>button]:text-sm [&>button]:font-medium [&>button]:hover:bg-canvas">
              <ActionLink className="justify-start" variant="quiet" href={`/resumes/${draft.id}/preview`} prefetch={false}>Preview</ActionLink>
              <button onClick={() => setRename(true)}>Rename</button>
              <button onClick={() => {
                copyKey.current ||= crypto.randomUUID();
                run({ type: "duplicate", key: copyKey.current });
              }}>Duplicate</button>
              <RevisionHistory {...draft} />
              <button className="text-danger" onClick={() => {
                if (window.confirm(`Permanently delete “${title}” and its previous versions?`)) run({ type: "delete" });
              }}>Delete</button>
            </fieldset>
          )}
          {busy && <p role="status">Saving…</p>}
          {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
        </>}
      </dialog>
    </>
  );
}
