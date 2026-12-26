"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Action";
import type { Draft } from "../resume/schema";
import { ids } from "../resume/sections";
import { choices, hasText, labels, selectContent, type Active, type Choice, type Kind } from "./selection";
import Published from "./Published";

export default function ShareDialog({ owner, resumeId, version, draft, disabled }: {
  owner: string; resumeId: string; version: number; draft: Draft; disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Active[]>([]);
  const [selected, setSelected] = useState<Choice[]>([]);
  const [kind, setKind] = useState<Kind>("private");
  const [review, setReview] = useState(false);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const headers = { "Content-Type": "application/json", "X-Editor-Account": owner };
  const existing = active.find(row => row.kind === kind);
  const isPrivate = kind === "private";
  const link = existing && (!isPrivate || token) ? window.location.origin +
    (isPrivate ? "/shared#" + token : "/portfolio/" + existing.id) : "";
  const snapshot = { content: selectContent(draft.content, selected), templateId: draft.templateId };

  function choose(value: Kind) {
    setKind(value);
    setReview(false);
    setMessage("");
    setSelected(["name", ...ids]);
  }

  async function open() {
    choose("private");
    setBusy(true);
    setLoaded(false);
    setActive([]);
    setToken("");
    dialog.current?.showModal();
    try {
      const result = await fetch("/api/publications?resumeId=" + encodeURIComponent(resumeId), { headers, cache: "no-store" });
      if (!result.ok) throw new Error();
      setActive(await result.json());
      setLoaded(true);
    } catch { setMessage("Could not check active links. Close and try again."); }
    finally { setBusy(false); }
  }

  async function change() {
    if (!existing && !review) return;
    if (existing && !confirm(isPrivate ? "Revoke access for everyone with this link?" : "Unpublish this portfolio?")) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch("/api/publications", {
        method: existing ? "DELETE" : "POST", headers,
        body: JSON.stringify(existing ? { id: existing.id } : { kind, selected, resumeId, version, confirmed: true }),
      });
      if (!result.ok) throw new Error();
      if (existing) {
        setActive(active.filter(item => item.id !== existing.id));
        if (isPrivate) setToken("");
        setMessage(isPrivate ? "Link revoked." : "Portfolio unpublished.");
      } else {
        const { id, token } = await result.json();
        setActive([...active, { id, version, kind }]);
        if (isPrivate) setToken(token);
        setMessage(isPrivate ? "Private link created. Copy it before closing." : "Portfolio published.");
      }
      setReview(false);
    } catch { setMessage("Could not confirm the change. Close and reopen sharing to check the current links."); }
    finally { setBusy(false); }
  }

  return <>
    <Button variant="secondary" disabled={disabled} onClick={open}>Share</Button>
    <dialog ref={dialog} aria-label="Share résumé" onCancel={event => { if (busy) event.preventDefault(); }}
      onClose={() => { setToken(""); setReview(false); }}
      className="m-auto max-h-[90dvh] w-[min(95vw,48rem)] rounded-xl bg-surface p-4 text-ink backdrop:bg-black/40 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Share résumé</h2>
        <Button variant="quiet" disabled={busy} onClick={() => dialog.current?.close()}>Close</Button>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {(["private", "portfolio"] as const).map(value =>
          <Button key={value} variant={value === kind ? "primary" : "secondary"} aria-pressed={value === kind}
            disabled={busy} onClick={() => choose(value)}>
            {value === "private" ? "Private link" : "Public portfolio"}{active.some(row => row.kind === value) ? " · Active" : ""}
          </Button>)}
      </div>
      <p>{isPrivate ? "Anyone with this link can view and forward it." : "Anyone can view this page. Search engines may index it."} Revoking access cannot recall downloaded copies.</p>
      <p className="my-2 text-muted">Only this saved snapshot is shared. Later edits stay private. Check free text for personal details.</p>
      <p role="status" className="my-3 font-medium">{busy ? "Checking…" : message}</p>
      {loaded && (existing ? <>
        <p className="mb-2">Active · Version {existing.version}</p>
        {link ? <div className="mb-4 flex flex-wrap gap-2">
          <input readOnly aria-label="Share URL" className="field-control" value={link} onFocus={e => e.target.select()} />
          <Button disabled={busy} onClick={async () => {
            try { await navigator.clipboard.writeText(link); setMessage("Link copied."); }
            catch { setMessage("Select the URL and copy it manually."); }
          }}>Copy link</Button>
          <a className="text-link self-center" target="_blank" rel="noopener noreferrer" href={link}>Open page</a>
        </div> : <p className="mb-4">Private links are shown once. Revoke this link to create a new one.</p>}
        <Button variant="secondary" disabled={busy} onClick={change}>{isPrivate ? "Revoke link" : "Unpublish portfolio"}</Button>
      </> : review ? <>
        <Published snapshot={snapshot} kind={kind} />
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} onClick={change}>{isPrivate ? "Create private link" : "Publish portfolio"}</Button>
          <Button variant="quiet" disabled={busy} onClick={() => setReview(false)}>Change selection</Button>
        </div>
      </> : <>
        <fieldset className="my-4 grid grid-cols-2 gap-2">
          <legend className="mb-2 font-semibold">Include in this snapshot</legend>
          {choices.filter(id => hasText(selectContent(draft.content, [id]))).map(id =>
            <label key={id} className="flex min-h-10 items-center gap-2">
              <input type="checkbox" checked={selected.includes(id)}
                onChange={e => setSelected(e.target.checked ? [...selected, id] : selected.filter(item => item !== id))} />
              {labels[id]}
            </label>)}
        </fieldset>
        <Button disabled={!hasText(snapshot.content) || busy} onClick={() => setReview(true)}>Preview selection</Button>
      </>)}
    </dialog>
  </>;
}
