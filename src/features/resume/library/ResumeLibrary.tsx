"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, Plus, Upload } from "lucide-react";
import { ActionLink, Button } from "@/components/ui/Action";
import { catalog, resolveTemplate } from "../catalog";
import DraftActions from "./DraftActions";
import TemplateThumbnail from "./TemplateThumbnail";

type Summary = { id: string; title: string; version: number; templateId: string; updatedAt: Date };
type Props = { drafts: Summary[]; owner: string; name: string };
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export default function ResumeLibrary({ drafts: initial, owner, name }: Props) {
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
      {!drafts.length ? (
        <section className="mt-8 rounded-xl bg-canvas px-5 py-12 text-center">
          <div className="mx-auto mb-6 flex h-28 justify-center"><TemplateThumbnail template="classic" /></div>
          <h2 className="break-words text-xl font-semibold">Welcome, {name}</h2>
          <p className="mt-2 text-muted">Your saved résumés will appear here.</p>
          <p className="mt-4"><Link href="/templates" className="text-link">Choose a template</Link> or <Link href="/upload" className="text-link">import a PDF or text file</Link>.</p>
        </section>
      ) : (
        <>
          <div className="mt-8 mb-4 flex items-center justify-between">
            <p className="text-sm text-muted">Recently edited · {drafts.length}</p>
            <div role="group" aria-label="Library layout" className="flex gap-1">
              <Button onClick={() => setList(false)} aria-pressed={!list} variant="quiet" aria-label="Grid view"
                className="aria-pressed:bg-brand-soft aria-pressed:text-brand"><LayoutGrid size={18} /></Button>
              <Button onClick={() => setList(true)} aria-pressed={list} variant="quiet" aria-label="List view"
                className="aria-pressed:bg-brand-soft aria-pressed:text-brand"><List size={19} /></Button>
            </div>
          </div>
          <ul className={list ? "divide-y divide-line border-y border-line" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
            {drafts.map(({ id, title, version, updatedAt, templateId }) => {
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
