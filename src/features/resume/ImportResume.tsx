"use client";

import { Button } from "@/components/ui/Action";
import Link from "next/link";
import { useState } from "react";
import ImportFile from "./components/ImportFile";
import ResumeEditor from "./components/ResumeEditor";
import { draftSchema, type Draft } from "./schema";
import { extractText } from "./extractText";
import { parseResume } from "./parseResume";

export default function ImportResume({ owner }: { owner: string }) {
  const [draft, setDraft] = useState<Draft>();
  const [raw, setRaw] = useState("");
  const [filename, setFilename] = useState("");
  const [reading, setReading] = useState(false);
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function read(file: File) {
    setReading(true);
    setError("");
    try {
      const text = await extractText(file);
      const parsed = parseResume(text);
      if (draft && !window.confirm("Replace your current import and any changes you made to it?")) return;
      setFilename(file.name);
      setKey(crypto.randomUUID());
      setRaw(text);
      setDraft(parsed);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the file.");
    } finally {
      setReading(false);
    }
  }

  async function create() {
    const parsed = draftSchema.safeParse(draft);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      window.scrollTo(0, 0);
      setError(issue.path.join(".") + " — " + issue.message);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/resumes", {
        method: "POST", body: JSON.stringify(parsed.data),
        headers: { "Content-Type": "application/json", "Idempotency-Key": key, "X-Editor-Account": owner },
      });
      const body = await response.json();
      if (!response.ok) {
        window.scrollTo(0, 0);
        setError(body.message || "Could not save the imported draft.");
        setBusy(false);
        return;
      }
      window.location.assign("/resumes/" + body.id + "/edit");
    } catch {
      window.scrollTo(0, 0);
      setError("Could not confirm the save. Retry to reopen the same draft.");
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5 px-6 py-10">
      <Link className="text-brand-hover" href="/dashboard">My résumés</Link>
      <h1 className="page-title">Import a résumé</h1>
      <p>Choose a text-based PDF or UTF-8 text file up to 2 MB and 60,000 characters.
        PDFs can have up to 20 pages. Scans and locked files aren’t supported.</p>
      <p className="text-sm text-slate-600">Your file stays in this browser. Review and correct the fields before saving a new draft.</p>
      <ImportFile disabled={busy || reading} filename={filename} onFile={read} />
      {reading && <p role="status">Reading the file in your browser…</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
      {draft && (
        <fieldset className="min-w-0 space-y-5" disabled={busy || reading}>
          <h2 className="text-lg font-semibold">Review imported details</h2>
          <p>Check names, contact information and section boundaries. Split experience and education into separate entries where needed.</p>
          <div className="rounded-lg bg-canvas p-4">
          <p className="text-sm font-medium">Review any missing details or leave them blank.</p>
          {(["name", "email", "phone", "summary", "skills", "experience", "education"] as const)
            .filter(field => !draft.content[field].length)
            .map(field => <span className="mr-2 inline-block text-sm text-amber-800" key={field}>Missing {field}</span>)}
          </div>
          <details>
            <summary className="cursor-pointer text-brand-hover">Compare with extracted text</summary>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-slate-50 p-4">{raw}</pre>
          </details>
          <label className="block font-semibold">Résumé title
            <input className="field-control" value={draft.title}
              onChange={event => setDraft({ ...draft, title: event.target.value })} />
          </label>
          <ResumeEditor data={draft.content} onChange={content => setDraft({ ...draft, content })} />
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface py-3">
            <span className="text-sm text-muted">Your existing drafts won’t change.</span>
            <Button onClick={create}>{busy ? "Saving…" : "Save new draft"}</Button>
          </div>
        </fieldset>
      )}

    </section>
  );
}
