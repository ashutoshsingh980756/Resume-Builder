import { useRef, useState } from "react";
import { Button } from "@/components/ui/Action";
import { draftSchema, type Draft } from "../schema";
import { tailor, tighten, type Edits } from "./role";

export default function RoleCopy({ draft, owner, terms }: { draft: Draft; owner: string; terms: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [edits, setEdits] = useState<Edits>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const retry = useRef<{ key: string; body: string } | null>(null);

  async function save() {
    const parsed = draftSchema.safeParse({ title, content: tailor(draft.content, edits), templateId: draft.templateId });
    if (!parsed.success) return setError("Check the title and keep each job description within 4,000 characters.");
    const body = JSON.stringify(parsed.data);
    if (retry.current?.body !== body) retry.current = { body, key: crypto.randomUUID() };
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/resumes", { method: "POST", body,
        headers: { "Content-Type": "application/json", "X-Editor-Account": owner, "Idempotency-Key": retry.current.key } });
      if (!res.ok) throw new Error();
      const { id } = await res.json();
      window.location.assign("/resumes/" + encodeURIComponent(id) + "/edit");
    } catch {
      setError("Could not confirm the copy. Retry with the same edits or check My résumés. Your original is unchanged.");
      setBusy(false);
    }
  }

  return <>
    <Button variant="secondary" className="mt-3" onClick={() => {
      setEdits({}); setTitle(""); setError(""); dialog.current?.showModal();
    }}>Create role-specific copy</Button>
    <dialog ref={dialog} aria-label="Tailor a copy" onCancel={event => { if (busy) event.preventDefault(); }}
      className="m-auto max-h-[90dvh] w-[min(95vw,48rem)] rounded-lg p-5 backdrop:bg-black/40">
      <h2 className="text-xl font-semibold">Tailor a copy</h2>
      <p className="my-2">Review each line. Only accepted edits go into the new résumé. Your original stays unchanged.</p>
      {terms.length > 0 && <p className="mb-3 break-words">Shared terms from the posting · {terms.join(", ")}</p>}
      <fieldset disabled={busy}>
        <label className="field-label">Copy title
          <input aria-label="Copy title" className="field-control" value={title} maxLength={120}
            placeholder="Product designer at Cedar Lane" onChange={event => setTitle(event.target.value)} />
        </label>
        {!draft.content.experience.some(job => job.description.trim()) &&
          <p className="py-3">No experience bullets yet. You can add them after creating the copy.</p>}
        {draft.content.experience.map((job, i) => job.description.split("\n").map((line, j) => {
          if (!line.trim()) return null;
          const id = i + "-" + j;
          const edit = edits[id] ?? { text: tighten(line), accepted: false };
          function update(text: string, accepted: boolean) {
            setEdits(current => ({ ...current, [id]: { text, accepted } }));
          }
          return <section className="mt-4 border-t border-line pt-3" key={id}>
            <h3 className="font-semibold">{job.jobTitle || "Experience " + (i + 1)} · Line {j + 1}</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <div><span className="text-muted">Original</span><p className="break-words">{line}</p></div>
              <label>Suggested wording
                <textarea aria-label={"Suggestion " + (i + 1) + "." + (j + 1)} className="field-control" rows={3}
                  value={edit.text} maxLength={4000} onChange={event => update(event.target.value, false)} />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" aria-pressed={edit.accepted} disabled={!edit.text.trim()}
                onClick={() => update(edit.text, true)}>{edit.accepted ? "Accepted" : "Accept edit"}</Button>
              <Button variant="quiet" aria-pressed={!edit.accepted} onClick={() => update(tighten(line), false)}>Keep original</Button>
            </div>
          </section>;
        }))}
        <p role="alert" className="my-2">{error}</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!title.trim()} onClick={save}>{busy ? "Creating…" : "Save copy"}</Button>
          <Button variant="quiet" onClick={() => dialog.current?.close()}>Cancel</Button>
        </div>
      </fieldset>
    </dialog>
  </>;
}
