"use client";

import { Button } from "@/components/ui/Action";
import { ArrowLeft, Eye, FileText, Palette, Search, Redo2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useResumeDraft } from "./useResumeDraft";
import { useEffect, useRef, useState } from "react";
import { useResumePrint } from "./print";
import dynamic from "next/dynamic";
import { catalog, templateIds, resolveTemplate } from "./catalog";
import type { Draft, SavedResume } from "./schema";

import ShareDialog from "../sharing/ShareDialog";
import { defaults } from "./design";
import { focusSection, focusIssue } from "./sections";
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
  const { draft, record, dirty, saving, message, issuePath, change, save, conflict, discard, canUndo, canRedo, undo, redo } = useResumeDraft(initial, preview ? undefined : owner);
  const [showPaper, setShowPaper] = useState(preview);
  const [panel, setPanel] = useState("Content");
  const ready = Boolean(record && !dirty && !saving && !conflict);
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
    <div className="mx-auto max-w-[1480px] px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:px-6 lg:pb-8">
      <div className="sticky top-0 z-10 border-b border-line bg-surface py-2 lg:flex lg:items-center lg:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link href="/resumes" className="text-link inline-flex min-h-11 shrink-0 items-center gap-1 text-sm" onNavigate={event => {
            if (dirty && !window.confirm("Leave without saving your changes?")) event.preventDefault();
          }}><ArrowLeft size={16} aria-hidden />My résumés</Link>
          {preview ? <h1 title={draft.title} className="min-w-0 flex-1 truncate text-xl font-semibold">{draft.title}</h1> : <>
            <input id="draft-title" aria-label="Résumé title" value={draft.title} maxLength={120}
              className="min-w-0 flex-1 border-b border-line py-2 text-base font-semibold"
              onChange={event => change({ title: event.target.value })} />
            <Button variant="secondary" disabled={saving || conflict} onClick={save}>Save</Button>
          </>}
        </div>
        <div className="mt-1 flex items-center justify-between gap-1 lg:mt-0 lg:gap-4">
          {!preview && <p role="status" className="min-w-0 flex-1 text-xs text-muted [overflow-wrap:anywhere] lg:max-w-64">
            {message || (record ? "Saved" : "Save to enable export")}
            {issuePath && <button type="button" className="text-link ml-2" onClick={() => {
              switchPanel(false);
              setPanel("Content");
              requestAnimationFrame(() => focusIssue(issuePath));
            }}>Fix field</button>}
          </p>}
          {preview && record && <Link className="text-link mr-auto" href={`/resumes/${record.id}/edit`}>Edit</Link>}
          <Downloads key={ready ? [owner, record?.id, record?.version].join("/") : "pending"}
            owner={owner} record={ready ? record : null} draft={draft} print={print}
            jump={section => {
              if (preview && record) return location.assign("/resumes/" + record.id + "/edit#section-" + section);
              switchPanel(false);
              setPanel("Content");
              requestAnimationFrame(() => focusSection(section));
            }}
            tighten={preview || draft.content.design?.spacing === "Tight" ? undefined : () => {
              switchPanel(false);
              setPanel("Design");
              change({ content: { ...draft.content, design: { ...defaults, ...draft.content.design, spacing: "Tight" } } });
            }} />
        </div>
      </div>
      <div className="my-2 flex flex-wrap items-center justify-between gap-1">
        {!preview && <div className="flex min-w-0 flex-1 basis-60 flex-wrap items-center gap-1">
          <Button variant="quiet" aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo}><Undo2 size={18}/></Button>
          <Button variant="quiet" aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo}><Redo2 size={18}/></Button>
          {conflict && <button className="text-link text-sm" onClick={discard}>Discard local changes and reload</button>}
        </div>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {record && owner ? <>
            <RevisionHistory id={record.id} version={record.version} owner={owner} disabled={!ready} />
            <ShareDialog owner={owner} resumeId={record.id} version={record.version} draft={draft} disabled={!ready} />
          </> : <>
            <button disabled className="min-h-11 text-muted">Version history</button>
            <Button disabled variant="secondary">Share</Button>
          </>}
          {!preview && (ready && record ?
            <Link className="text-link" href={`/resumes/${record.id}/preview`}>Preview saved version</Link> :
            <span className="font-medium text-muted">Preview saved version</span>)}
        </div>
      </div>
      <div className={preview ? "mx-auto max-w-4xl" : "grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"}>
        {!preview && (
          <fieldset className={`min-w-0 rounded-xl border border-line p-4 ${showPaper ? "hidden lg:block" : ""}`}>
            <div role="group" aria-label="Editor tools" className="mb-5 hidden grid-cols-3 rounded-lg bg-canvas p-1 lg:grid">
              {["Content", "Design", "Job review"].map(name => (
                <button key={name} type="button" aria-pressed={panel === name} onClick={() => setPanel(name)}
                  className="min-h-11 rounded-md text-sm font-semibold text-muted hover:text-ink aria-pressed:bg-mint aria-pressed:text-teal aria-pressed:shadow-sm">
                  {name}
                </button>
              ))}
            </div>
            <div hidden={panel !== "Design"}>
              <label className="mb-5 flex items-center gap-3 text-sm font-medium">Template
                <select className="rounded border p-2" value={draft.templateId}
                  onChange={event => change({ templateId: resolveTemplate(event.target.value) })}>
                  {templateIds.map(id => <option key={id} value={id}>{catalog[id].name}</option>)}
                </select>
              </label>
              <DesignControls value={draft.content.design} onChange={design => change({ content: { ...draft.content, design } })} />
            </div>
            <div hidden={panel !== "Job review"}>
              <JobReview draft={draft} owner={ready ? owner : undefined} onJump={() => setPanel("Content")} />
            </div>
            <div hidden={panel !== "Content"}>
              <ResumeEditor template={draft.templateId} aiEnabled={aiEnabled} data={draft.content} onChange={content => change({ content })} />
            </div>
          </fieldset>
        )}
        <div className={`min-w-0 self-start rounded-xl bg-brand-soft p-3 lg:sticky lg:top-24 ${showPaper ? "" : "hidden lg:block"}`}>
          <PaperPreview design={draft.content.design}>
            <div ref={contentRef} className="@container [overflow-wrap:anywhere]">
              <ResumeViewer template={draft.templateId} data={draft.content} />
            </div>
          </PaperPreview>
        </div>
      </div>
      {!preview && <nav aria-label="Editor views" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-surface p-1 pb-[max(.25rem,env(safe-area-inset-bottom))] lg:hidden">
        {Object.entries({ Content: FileText, Design: Palette, "Job review": Search, Preview: Eye }).map(([name, Icon]) =>
          <button type="button" key={name} aria-pressed={showPaper ? name === "Preview" : panel === name}
            className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-xs font-medium text-muted aria-pressed:bg-mint aria-pressed:text-teal"
            onClick={() => {
              switchPanel(name === "Preview");
              if (name !== "Preview") {
                if (panel !== name) requestAnimationFrame(() => window.scrollTo(0, 0));
                setPanel(name);
              }
            }}><Icon size={18} aria-hidden />{name}</button>)}
      </nav>}
    </div>
  );
}
