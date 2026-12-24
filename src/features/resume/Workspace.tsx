"use client";

import { Button } from "@/components/ui/Action";
import Link from "next/link";
import { useResumeDraft } from "./useResumeDraft";
import { useEffect, useRef, useState } from "react";
import { useResumePrint } from "./print";
import dynamic from "next/dynamic";
import { catalog, templateIds, resolveTemplate } from "./catalog";
import type { Draft, SavedResume } from "./schema";

import ShareDialog from "../sharing/ShareDialog";
import Downloads from "./components/Downloads";
import RevisionHistory from "./components/RevisionHistory";
import JobReview from "./guidance/JobReview";
import DesignControls from "./components/DesignControls";
import PaperPreview from "./components/PaperPreview";
import ResumeViewer from "./components/ResumeViewer";

const ResumeEditor = dynamic(() => import("./components/ResumeEditor"), {
  // Mount only when interactive and avoid script preloads without a nonce during SSR.
  ssr: false,
  loading: () => <p>Loading editor…</p>,
});

type Props = { owner?: string; initial: Draft | SavedResume; preview?: boolean; aiEnabled?: boolean };

export default function Workspace({ owner, initial, preview = false, aiEnabled = false }: Props) {
  const { draft, record, dirty, saving, message, change, save, conflict, discard, canUndo, canRedo, undo, redo } = useResumeDraft(initial, preview ? undefined : owner);
  const [showPaper, setShowPaper] = useState(preview);
  const positions = useRef([0, 0]);

  function switchPanel(next: boolean) {
    if (next === showPaper) return;
    positions.current[Number(showPaper)] = window.scrollY;
    setShowPaper(next);
    requestAnimationFrame(() => window.scrollTo(0, positions.current[Number(next)]));
  }

  useEffect(() => {
    if (preview) return;
    function shortcuts(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      if (!event.repeat && !saving && !conflict) void save();
    }
    function warn(event: BeforeUnloadEvent) {
      if (dirty) event.preventDefault();
    }
    window.addEventListener("keydown", shortcuts);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("keydown", shortcuts);
      window.removeEventListener("beforeunload", warn);
    };
  }, [preview, dirty, save, saving, conflict]);

  const { contentRef, print } = useResumePrint(draft.title, draft.content.design);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className={`mb-4 border-b border-line bg-surface py-2 ${preview ? "" : "sticky top-0 z-10"}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">

        <Link href="/dashboard" className="text-link text-sm" onNavigate={event => {
          if (dirty && !window.confirm("Leave without saving your changes?")) event.preventDefault();
        }}>My résumés</Link>
        {preview ? <h1 title={draft.title} className="mr-auto min-w-0 truncate text-xl font-semibold">{draft.title}</h1> : (
          <input aria-label="Résumé title" value={draft.title} maxLength={120}
            className="min-w-0 flex-1 border-b border-line py-2 text-base font-semibold"
            onChange={event => change({ title: event.target.value })} />
        )}
        {!preview && <Button disabled={saving || conflict} onClick={save}>Save</Button>}
      </div>
      <div className="flex flex-wrap items-center gap-x-1 text-sm sm:gap-x-3">
        {!preview && <>
          <div role="group" aria-label="Workspace view" className="flex lg:hidden">
            <Button variant="quiet" aria-pressed={!showPaper} className="aria-pressed:bg-brand-soft" onClick={() => switchPanel(false)}>Edit</Button>
            <Button variant="quiet" aria-pressed={showPaper} className="aria-pressed:bg-brand-soft" onClick={() => switchPanel(true)}>Preview</Button>
          </div>
          <Button variant="quiet" title="Undo this session’s last edit" disabled={!canUndo} onClick={undo}>Undo</Button>
          <Button variant="quiet" title="Redo this session’s last edit" disabled={!canRedo} onClick={redo}>Redo</Button>
        </>}
        <p role="status" className="min-h-5 flex-1 basis-full text-sm text-muted sm:basis-auto">{message}</p>
        {conflict && <button className="text-link" onClick={discard}>Discard local changes and reload</button>}
      </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-4 text-sm">
        {record && owner && !dirty && !saving && (
          <RevisionHistory id={record.id} version={record.version} owner={owner} />
        )}
        {record && !dirty && (
          <Link href={`/resumes/${record.id}/${preview ? "edit" : "preview"}`}>
            {preview ? "Edit" : "Preview saved version"}
          </Link>
        )}
        {record && owner && !dirty && !saving && <ShareDialog owner={owner} resumeId={record.id} version={record.version} draft={draft} />}
        <Button variant="secondary" onClick={() => print()}>Print</Button>
        {record && owner && !saving && !dirty && <Downloads owner={owner} id={record.id} version={record.version} title={draft.title} />}
      </div>
      <div className={preview ? "mx-auto max-w-4xl" : "grid gap-6 lg:grid-cols-2"}>
        {!preview && (
          <fieldset className={`min-w-0 rounded-xl border border-line p-4 ${showPaper ? "hidden lg:block" : ""}`}>
            <label className="mb-5 flex items-center gap-3 text-sm font-medium">Template
              <select className="rounded border p-2" value={draft.templateId}
                onChange={event => change({ templateId: resolveTemplate(event.target.value) })}>
                {templateIds.map(id => <option key={id} value={id}>{catalog[id].name}</option>)}
              </select>
            </label>
            <DesignControls value={draft.content.design} onChange={design => change({ content: { ...draft.content, design } })} />
            <JobReview draft={draft} owner={record && !dirty && !saving && !conflict ? owner : undefined} />
            <ResumeEditor template={draft.templateId} aiEnabled={aiEnabled} data={draft.content} onChange={content => change({ content })} />
          </fieldset>
        )}
        <div className={`min-w-0 self-start rounded-xl bg-canvas p-2 lg:sticky lg:top-32  ${showPaper ? "" : "hidden lg:block"}`}>
          <PaperPreview design={draft.content.design}>
            <div ref={contentRef} className="@container [overflow-wrap:anywhere]">
              <ResumeViewer template={draft.templateId} data={draft.content} />
            </div>
          </PaperPreview>
        </div>
      </div>
    </div>
  );
}
