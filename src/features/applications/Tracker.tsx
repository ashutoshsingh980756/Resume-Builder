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
  return <p className="min-w-0 text-sm text-muted [overflow-wrap:anywhere]">
    {resume.title} · Submitted version {submitted} · {expired ? "History expired" :
      <Link className="text-link" href={"/resumes/" + resumeId + "/preview"}>
        {resume.version === submitted ? "Preview" : "Open latest and view history"}
      </Link>}
  </p>;
}

export default function Tracker({ initial, resumes, owner }: { initial: Entry[]; resumes: ResumeChoice[]; owner: string }) {
  const [board, setBoard] = useState<boolean>();
  const [stage, setStage] = useState<Entry["status"]>("Applied");
  useEffect(() => setBoard(window.matchMedia("(min-width: 1024px)").matches), []);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const [rows, setRows] = useState(initial);
  useEffect(() => {
    if (board === undefined) return;
    // A streamed list can arrive after the browser's first fragment scroll.
    const target = initial.find(row => location.hash === "#application-" + row.id);
    if (!target) return;
    const item = document.getElementById("application-" + target.id);
    item?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: "center" });
  }, [initial, board]);
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState<Entry | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const current = editing === "new" ? null : editing;
  const visible = rows.filter(row => filter === "All" || row.status === filter);
  function openDetails(entry: Entry | "new", status: Entry["status"]) {
    setMessage("");
    setStage(status);
    setEditing(entry);
    requestAnimationFrame(() => document.getElementById("company")?.focus());
  }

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
    const submission = choice && { id: choice.id, version: choice.version };
    if (current) void write("PUT", { ...data, id: current.id, version: current.version, submission });
    else void write("POST", { ...data, submission });
  }

  function card(row: Entry) {
    return <li key={row.id} id={"application-" + row.id} tabIndex={-1}
      className="flex min-w-0 scroll-mt-24 flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4 target:ring-2 target:ring-brand">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h3 className="text-base font-semibold">{row.role}</h3>
        <p className="mt-1 text-sm text-muted">{row.company} · {row.status}</p>
        <Submission entry={row} />
        {!!now && row.reminder && <p className="mt-2 text-sm font-medium text-teal">
          {reminderState(row.reminder, now)} · {new Date(row.reminder).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} · {Intl.DateTimeFormat().resolvedOptions().timeZone}
        </p>}
      </div>
      <Button variant="secondary" disabled={busy} onClick={() => openDetails(row, row.status)}>Edit</Button>
    </li>;
  }

  return <div className={`mx-auto px-4 py-6 sm:px-7 ${editing ? "max-w-4xl" : "max-w-[1500px]"}`}>
    <div className="my-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="page-title">Applications</h1>
      {!editing && <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => openDetails("new", "Saved")}>Save a job</Button>
        <Button disabled={busy} onClick={() => openDetails("new", "Applied")}>Add application</Button>
      </div>}
    </div>
    <p role="status" className="mb-3 text-sm">{message}</p>
    {editing ? <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2">
        <legend className="px-2 font-semibold">{current ? "Edit application" : "New application"}</legend>
        <label className="min-w-0">Company<input id="company" className="field-control" name="company" required maxLength={180} defaultValue={current?.company} /></label>
        <label className="min-w-0">Role<input className="field-control" name="role" required maxLength={180} defaultValue={current?.role} /></label>
        <label>Status<select name="status" className="field-control" value={stage} onChange={event => setStage(event.target.value as Entry["status"])}>
          {statuses.filter(status => !current?.submitted || status !== "Saved").map(status => <option key={status}>{status}</option>)}
        </select></label>
        {current?.submitted ? <Submission entry={current} /> : stage === "Saved" ? <p className="self-center text-sm text-muted">Choose Applied when you send your résumé to record the version.</p> : <label className="min-w-0">Submitted résumé
          <select name="resume" className="field-control"><option value="">None</option>
            {resumes.map(r => <option key={r.id} value={r.id}>{r.title} · v{r.version}</option>)}
          </select>
        </label>}
        <label className="min-w-0 sm:col-span-2">Job description<textarea name="description" className="field-control" rows={6}
          defaultValue={current?.description} maxLength={20000} /></label>
        <FollowUp entry={current} owner={owner} />
        <p className="text-sm text-muted sm:col-span-2">The submitted version is fixed when added. Only the latest 20 previous versions are retained. Deleting the résumé removes its link and contents from the tracker.</p>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit">{stage === "Saved" ? "Save job" : "Save application"}</Button>
          <Button variant="quiet" onClick={() => setEditing(null)}>Cancel</Button>
          {current && <Button variant="quiet" onClick={() => {
            if (confirm("Delete this application? The résumé will stay in your library.")) void write("DELETE", { id: current.id, version: current.version });
          }}>Delete application</Button>}
        </div>
      </fieldset>
    </form> : <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Application view" className="rounded-xl border border-line bg-surface p-1">
          {["Board", "List"].map(view => <Button key={view} variant="quiet" aria-pressed={board === (view === "Board")}
            className="aria-pressed:bg-mint aria-pressed:text-teal" onClick={() => setBoard(view === "Board")}>{view}</Button>)}
        </div>
        <label className="text-sm">Filter by status
          <select className="ml-2 rounded-lg border border-line bg-surface p-2" value={filter} onChange={e => setFilter(e.target.value)}>
            {["All", ...statuses].map(status => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {!visible.length ? <p className="py-10 text-muted">{rows.length ? "No applications with this status." : "Save a job to revisit later or add your first application."}</p>
        : board ? <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(185px,1fr))]">
          {statuses.filter(status => filter === "All" || filter === status).map(status => {
            const entries = visible.filter(row => row.status === status);
            return <section key={status} className={`min-w-0 rounded-2xl p-3 ${status === "Interviewing" ? "bg-mint" : "bg-brand-soft"}`}>
              <h2 className="mb-3 flex items-center justify-between font-semibold">{status}<span className="text-sm text-muted">{entries.length}</span></h2>
              {entries.length ? <ul className="grid gap-3">{entries.map(card)}</ul> : <p className="text-sm text-muted">No roles yet</p>}
            </section>;
          })}
        </div> : <ul className="mt-5 grid gap-3">{visible.map(card)}</ul>}
    </>}
  </div>;
}
