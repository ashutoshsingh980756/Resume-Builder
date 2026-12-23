"use client";

import Link from "next/link";
import { useResumeDraft } from "./useResumeDraft";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import dynamic from "next/dynamic";
import { catalog, templateIds, resolveTemplate } from "./catalog";
import type { Draft, SavedResume } from "./schema";

import RevisionHistory from "./components/RevisionHistory";
import ResumeViewer from "./components/ResumeViewer";

const ResumeEditor = dynamic(() => import("./components/ResumeEditor"), {
  loading: () => <p>Loading editor…</p>,
});

type Props = { owner?: string; initial: Draft | SavedResume; preview?: boolean; aiEnabled?: boolean };

export default function Workspace({ owner, initial, preview = false, aiEnabled = false }: Props) {
  const { draft, record, dirty, saving, message, change, save, conflict, discard } = useResumeDraft(initial, owner);
  const contentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef, documentTitle: draft.title,
    pageStyle: `
      @page { size: A4; margin: 12mm; }
      @media print {
        body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        body * { overflow: visible !important; overflow-wrap: anywhere; box-shadow: none !important; }
        h2, h3 { break-after: avoid; }
        section > div:has(h3) { break-inside: avoid; }
      }
    `, });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-5 flex flex-wrap items-center gap-4">
        <Link href="/dashboard" className="text-sm text-violet-700" onNavigate={event => {
          if (dirty && !window.confirm("Leave without saving your changes?")) event.preventDefault();
        }}>My résumés</Link>
        {preview ? <h1 className="mr-auto text-xl font-semibold">{draft.title}</h1> : (
          <input aria-label="Résumé title" value={draft.title} maxLength={120}
            className="mr-auto min-w-0 border-b border-slate-300 py-2 text-lg font-semibold"
            onChange={event => change({ title: event.target.value })} />
        )}
        {record && owner && !dirty && !saving && (
          <RevisionHistory id={record.id} version={record.version} owner={owner} />
        )}
        {record && !dirty && (
          <Link href={`/resumes/${record.id}/${preview ? "edit" : "preview"}`}>
            {preview ? "Edit" : "Preview saved version"}
          </Link>
        )}
        <button type="button" onClick={() => print()} className="cursor-pointer rounded-lg border px-4 py-2">Print</button>
        {!preview && (
          <button type="button" disabled={saving || conflict} onClick={save}
            className="cursor-pointer rounded-lg bg-violet-700 px-5 py-2 text-white disabled:opacity-50">Save</button>
        )}
      </div>
      <p role="status" className="mb-3 text-sm text-slate-700">{message}</p>
      {conflict && <button className="mb-4 underline" onClick={discard}>Discard local changes and reload</button>}
      <div className={preview ? "mx-auto max-w-4xl" : "grid gap-6 lg:grid-cols-2"}>
        {!preview && (
          <fieldset className="min-w-0 rounded-xl border border-slate-200 p-5">
            <label className="mb-5 flex items-center gap-3 text-sm font-medium">Template
              <select className="rounded border p-2" value={draft.templateId}
                onChange={event => change({ templateId: resolveTemplate(event.target.value) })}>
                {templateIds.map(id => <option key={id} value={id}>{catalog[id].name}</option>)}
              </select>
            </label>
            <ResumeEditor aiEnabled={aiEnabled} data={draft.content} onChange={content => change({ content })} />
          </fieldset>
        )}
        <div className="min-w-0 self-start rounded-xl bg-slate-100 p-4 lg:sticky lg:top-4 lg:max-h-[90vh] lg:overflow-auto">
          <div ref={contentRef} className="@container break-words">
            <ResumeViewer template={draft.templateId} data={draft.content} />
          </div>
        </div>
      </div>
    </div>
  );
}
