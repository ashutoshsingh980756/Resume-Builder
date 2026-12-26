"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarClock, LayoutGrid, List, Plus, Search, Upload } from "lucide-react";
import { ActionLink, Button } from "@/components/ui/Action";
import { catalog, resolveTemplate } from "../catalog";
import DraftActions from "./DraftActions";
import TemplateThumbnail from "./TemplateThumbnail";

type Summary = { id: string; title: string; version: number; templateId: string; updatedAt: Date };
type Reminder = { id: string; role: string; company: string; reminder: string | null };
type Props = { reminders: Reminder[]; drafts: Summary[]; owner: string; name: string };
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function ResumeLibrary({ drafts: initial, owner, name, reminders }: Props) {
  const [drafts, setDrafts] = useState(initial);
  const requestId = useRef(0);

  async function refresh() {
    const id = ++requestId.current;
    const result = await fetch("/api/resumes", {
      cache: "no-store", headers: { "X-Editor-Account": owner },
    });
    if (!result.ok) throw new Error();
    const rows: (Omit<Summary, "updatedAt"> & { updatedAt: string })[] = await result.json();
    if (id === requestId.current) {
      setDrafts(rows.map(row => ({ ...row, updatedAt: new Date(row.updatedAt) })));
    }
  }

  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(true), []);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const term = query.trim().toLowerCase();
  const visible = drafts.filter(row => row.title.toLowerCase().includes(term));
  if (sort === "oldest") visible.reverse();
  if (sort === "title") visible.sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }));
  const [list, setList] = useState(false);
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="page-title">My résumés</h1>
        <div className="flex flex-wrap gap-2">
          <ActionLink variant="secondary" href="/applications">Applications</ActionLink>
          <ActionLink variant="secondary" href="/upload"><Upload size={16} />Import</ActionLink>
          <ActionLink href="/templates"><Plus size={18} />New résumé</ActionLink>
        </div>
      </div>
      {(drafts.length > 0 || reminders.length > 0) && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {drafts.length > 0 && <Link prefetch={false} href={`/resumes/${drafts[0].id}/edit`}
            className="flex min-w-0 flex-col justify-center rounded-xl bg-brand-soft p-5 hover:underline">
            <span className="text-sm font-semibold text-brand">Continue editing →</span>
            <span className="mt-1 truncate text-lg font-semibold" title={drafts[0].title}>{drafts[0].title}</span>
            <span className="text-sm text-muted">Version {drafts[0].version} · {date.format(drafts[0].updatedAt)}</span>
          </Link>}
          {reminders.length > 0 && <section className="min-w-0 rounded-xl border border-line p-4">
            <h2 className="mb-2 flex items-center gap-2 font-semibold"><CalendarClock size={18} aria-hidden />Upcoming reminders</h2>
            {reminders.map(row => row.reminder && <a key={row.id} href={"/applications#application-" + row.id}
              className="flex flex-wrap items-center justify-between gap-x-2 py-1 text-sm hover:underline">
              <span className="min-w-0 break-words font-medium text-brand">{row.role} · {row.company}</span>
              <time className="text-muted" dateTime={row.reminder}>{local
                ? new Date(row.reminder).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
                : date.format(new Date(row.reminder))}</time>
            </a>)}
          </section>}
        </div>
      )}
      {!drafts.length ? (
        <section className="mt-8 rounded-xl bg-canvas px-5 py-12 text-center">
          <div className="mx-auto mb-6 flex h-28 justify-center"><TemplateThumbnail template="classic" /></div>
          <h2 className="break-words text-xl font-semibold">Welcome, {name}</h2>
          <p className="mt-2 text-muted">Your saved résumés will appear here.</p>
          <p className="mt-4"><Link href="/templates" className="text-link">Choose a template</Link> or <Link href="/upload" className="text-link">import a PDF or text file</Link>.</p>
        </section>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
            <label className="relative min-w-0 flex-1 basis-64">
              <Search size={18} className="absolute top-3 left-3 text-muted" aria-hidden />
              <input type="search" aria-label="Search résumés" className="field-control pl-10" placeholder="Search by title"
                value={query} onChange={event => setQuery(event.target.value)} />
            </label>
            <select aria-label="Sort résumés" className="min-h-11 max-w-full rounded-lg border border-control bg-surface px-2 text-sm"
              value={sort} onChange={event => setSort(event.target.value)}>
              <option value="recent">Recently edited</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title A–Z</option>
            </select>
            <div role="group" aria-label="Library layout" className="flex gap-1">
              <Button onClick={() => setList(false)} aria-pressed={!list} variant="quiet" aria-label="Grid view"
                className="aria-pressed:bg-brand-soft aria-pressed:text-brand"><LayoutGrid size={18} /></Button>
              <Button onClick={() => setList(true)} aria-pressed={list} variant="quiet" aria-label="List view"
                className="aria-pressed:bg-brand-soft aria-pressed:text-brand"><List size={19} /></Button>
            </div>
          </div>
          <p role="status" className="my-3 text-sm text-muted">{visible.length} of {drafts.length} résumés</p>
          {!visible.length && <div className="rounded-lg bg-canvas p-6 text-center">
            <h2 className="mb-2 font-semibold">No matching résumés</h2>
            <Button variant="secondary" onClick={() => { setQuery(""); setSort("recent"); }}>Reset filters</Button>
          </div>}
          <ul aria-label="Saved résumés" className={list ? "divide-y divide-line border-y border-line" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
            {visible.map(({ id, title, version, updatedAt, templateId }) => {
              const template = resolveTemplate(templateId);
              const edit = "/resumes/" + id + "/edit";
              return (
                <li key={id} className={list ? "flex items-center gap-3 py-4" : "flex min-w-0 flex-col rounded-xl border border-line p-3"}>
                  <Link href={edit} prefetch={false} aria-label={`Continue editing ${title}`}
                    className={`flex shrink-0 justify-center rounded-lg bg-canvas hover:bg-brand-soft ${list ? "h-20 w-16 py-2" : "h-44 py-4"}`}>
                    <TemplateThumbnail template={template} />
                  </Link>
                  <div className={`flex min-w-0 flex-1 items-start gap-2 ${list ? "" : "pt-3 pl-1"}`}>
                    <div className="min-w-0 flex-1">
                      <Link href={edit} prefetch={false} className="font-semibold [overflow-wrap:anywhere] hover:text-brand">{title}</Link>
                      <p className="mt-1 text-sm text-muted">{catalog[template].name} · <time dateTime={updatedAt.toISOString()}>{date.format(updatedAt)}</time></p>
                    </div>
                    <DraftActions refresh={refresh} id={id} owner={owner} version={version} title={title} />
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
