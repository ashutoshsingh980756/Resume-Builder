"use client";

import Link from "next/link";
import FollowUp from "./FollowUp";
import { localTime, reminderState } from "./reminders";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Action";
import { statuses, type Entry } from "./model";

type ResumeChoice = { id: string; title: string; version: number };

function Submission({ entry }: { entry: Entry }) {
  const { resume, submitted, resumeId } = entry;
  if (!submitted) return null;
  if (!resume) return <p>Résumé deleted · Submitted version {submitted}</p>;
  const expired = resume.version - submitted > 20;
  return <p className="text-sm text-muted">
    {resume.title} · Submitted version {submitted} · {expired ? "History expired" :
      <Link className="text-link" href={"/resumes/" + resumeId + "/preview"}>
        {resume.version === submitted ? "Preview" : "Open latest and view history"}
      </Link>}
  </p>;
}

export default function Tracker({ initial, resumes, owner }: { initial: Entry[]; resumes: ResumeChoice[]; owner: string }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const [rows, setRows] = useState(initial);
  useEffect(() => {
    // A streamed list can arrive after the browser's first fragment scroll.
    const target = initial.find(row => location.hash === "#application-" + row.id);
    if (!target) return;
    const item = document.getElementById("application-" + target.id);
    item?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: "center" });
  }, [initial]);
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const current = editing === "new" ? null : editing;
  const visible = rows.filter(row => filter === "All" || row.status === filter);
  async function write(method: string, data: object) {
    setBusy(true);
    setMessage("");
    const headers = { "Content-Type": "application/json", "X-Editor-Account": owner };
    let saved = false;
    try {
      const result = await fetch("/api/applications", { method, headers, body: JSON.stringify(data) });
      if (!result.ok) {
        setMessage(result.status === 409 ? "The application or résumé changed. Reload before trying again." : "Could not save. Check the fields and your session.");
        return;
      }
      saved = true;
      setEditing(null);
      setFilter("All");
      const list = await fetch("/api/applications", { headers, cache: "no-store" });
      if (!list.ok) throw new Error();
      setRows(await list.json());
      setMessage(method === "DELETE" ? "Application deleted." : "Application saved.");
    } catch {
      setMessage(saved ? "Saved. Reload to refresh your list." : "Could not confirm the change. Reload before retrying.");
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const choice = resumes.find(item => item.id === form.get("resume"));
    const time = String(form.get("reminder") || "");
    const reminder = time ? new Date(time).toISOString() : null;
    if (time && localTime(reminder) !== time) {
      setMessage("This local time is unavailable. Choose another time.");
      return;
    }
    const data = { notes: form.get("notes"), reminder, letter: form.get("letter"), letterFont: form.get("letterFont"),
      company: form.get("company"), role: form.get("role"), description: form.get("description"), status: form.get("status") };
    if (current) void write("PUT", { ...data, id: current.id, version: current.version });
    else void write("POST", { ...data, submission: choice && { id: choice.id, version: choice.version } });
  }

  return <div className="mx-auto max-w-4xl px-4 py-10">
    <Link href="/dashboard" className="text-link">My résumés</Link>
    <div className="my-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="page-title">Applications</h1>
      {!editing && <Button disabled={busy} onClick={() => setEditing("new")}>Add application</Button>}
    </div>
    <p role="status" className="mb-3 text-sm">{message}</p>
    {editing ? <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 rounded-xl border border-line p-4 sm:grid-cols-2">
        <legend className="px-2 font-semibold">{current ? "Edit application" : "New application"}</legend>
        <label>Company<input className="field-control" name="company" required maxLength={180} defaultValue={current?.company} /></label>
        <label>Role<input className="field-control" name="role" required maxLength={180} defaultValue={current?.role} /></label>
        <label>Status<select name="status" className="field-control" defaultValue={current?.status}>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select></label>
        {current ? <Submission entry={current} /> : <label className="min-w-0">Submitted résumé
          <select name="resume" className="field-control"><option value="">None</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.title} · v{r.version}</option>)}
          </select>
        </label>}
        <label className="sm:col-span-2">Job description<textarea name="description" className="field-control" rows={6}
          defaultValue={current?.description} maxLength={20000} /></label>
        <FollowUp entry={current} owner={owner} />
        <p className="text-sm text-muted sm:col-span-2">The submitted version is fixed when added. Only the latest 20 previous versions are retained. Deleting the résumé removes its link and contents from the tracker.</p>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit">Save application</Button>
          <Button variant="quiet" onClick={() => setEditing(null)}>Cancel</Button>
          {current && <Button variant="quiet" onClick={() => {
            if (confirm("Delete this application? The résumé will stay in your library.")) void write("DELETE", { id: current.id, version: current.version });
          }}>Delete application</Button>}
        </div>
      </fieldset>
    </form> : <>
      <label className="text-sm">Filter by status
        <select className="ml-2 rounded border border-line p-2" value={filter} onChange={e => setFilter(e.target.value)}>
          {["All", ...statuses].map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      {!visible.length && <p className="py-10 text-muted">{rows.length ? "No applications with this status." : "Add your first application to track where you sent each résumé."}</p>}
      <ul className="mt-4 divide-y divide-line">{visible.map(row => <li key={row.id} id={"application-" + row.id} tabIndex={-1} className="scroll-mt-24 target:bg-brand-soft flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="min-w-0 break-words">
          <h2 className="text-lg font-semibold">{row.role}</h2>
          <p>{row.company} · {row.status}</p>
          <Submission entry={row} />
          {!!now && row.reminder && <p className="mt-1 font-medium text-brand">
            {reminderState(row.reminder, now)} · {new Date(row.reminder).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} · {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </p>}
        </div>
        <Button variant="secondary" disabled={busy} onClick={() => setEditing(row)}>Edit</Button>
      </li>)}</ul>
    </>}
  </div>;
}
