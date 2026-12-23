"use client";

import Link from "next/link";
import { useState } from "react";
import ResumeEditor from "./components/ResumeEditor";
import { draftSchema, type Draft } from "./schema";
import { extractText } from "./extractText";
import { parseResume } from "./parseResume";

export default function ImportResume({ owner }: { owner: string }) {
  const [draft, setDraft] = useState<Draft>();
  const [raw, setRaw] = useState("");
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function read(file: File) {
    setBusy(true);
    setError("");
    setDraft(undefined);
    setRaw("");
    try {
      const text = await extractText(file);
      const parsed = parseResume(text);
      setKey(crypto.randomUUID());
      setRaw(text);
      setDraft(parsed);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the file.");
    } finally {
      setBusy(false);
    }
  }

  async function create() {
    const parsed = draftSchema.safeParse(draft);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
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
        setError(body.message || "Could not save the imported draft.");
        setBusy(false);
        return;
      }
      window.location.assign("/resumes/" + body.id + "/edit");
    } catch {
      setError("Could not confirm the save. Retry to reopen the same draft.");
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5 px-6 py-10">
      <Link className="text-violet-700" href="/dashboard">My résumés</Link>
      <h1 className="text-2xl font-bold">Import a résumé</h1>
      <p>Choose a text-based PDF or UTF-8 text file up to 2 MB and 60,000 characters.
        PDFs can have up to 20 pages. Scans and locked files aren’t supported.</p>
      <p className="text-sm text-slate-600">Your file stays in this browser. Review and correct the fields before saving a new draft.</p>
      <input aria-label="Résumé file" type="file" accept=".txt,.pdf" disabled={busy}
        className="w-full rounded-xl border border-dashed p-5 file:mr-3 file:rounded-lg file:bg-violet-100 file:p-3"
        onChange={event => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void read(file);
        }} />
      {busy && <p role="status">Working…</p>}
      {draft && (
        <fieldset className="space-y-5" disabled={busy}>
          <h2 className="text-lg font-semibold">Review imported details</h2>
          <p>Check names, contact information and section boundaries. Split experience and education into separate entries where needed.</p>
          {(["name", "email", "phone", "summary", "skills", "experience", "education"] as const)
            .filter(field => !draft.content[field].length)
            .map(field => <span className="mr-2 inline-block text-sm text-amber-800" key={field}>Missing {field}</span>)}
          <details>
            <summary className="cursor-pointer text-violet-700">Compare with extracted text</summary>
            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-slate-50 p-4">{raw}</pre>
          </details>
          <label className="block font-semibold">Résumé title
            <input className="block w-full rounded border p-2" value={draft.title}
              onChange={event => setDraft({ ...draft, title: event.target.value })} />
          </label>
          <ResumeEditor data={draft.content} onChange={content => setDraft({ ...draft, content })} aiEnabled={false} />
          <button type="button" className="rounded-lg bg-violet-700 px-5 py-3 text-white" onClick={create}>Save new draft</button>
        </fieldset>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </section>
  );
}
