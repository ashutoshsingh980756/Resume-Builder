"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import { ActionLink, Button } from "@/components/ui/Action";
import { catalog, type TemplateId } from "../catalog";
import { resumeMockData } from "../sample";
import TemplateThumbnail from "../library/TemplateThumbnail";
import ResumeViewer from "./ResumeViewer";
import ScaledSample from "./ScaledSample";

export default function TemplatePreview({ id, href }: { id: TemplateId; href: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const { name } = catalog[id];
  useEffect(() => {
    const target = opener.current?.parentElement;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <>
    <div className="relative rounded-lg bg-canvas p-4 hover:ring-1 hover:ring-brand">
      <div className="mx-auto max-w-60">
        {visible ? <ScaledSample><ResumeViewer template={id} data={resumeMockData} /></ScaledSample>
          : <div className="flex aspect-[1/1.414] justify-center"><TemplateThumbnail template={id} /></div>}
      </div>
      <button type="button" ref={opener} aria-haspopup="dialog" aria-label={`Preview ${name}`}
        onClick={() => { setOpen(true); dialog.current?.showModal(); }}
        className="mt-3 flex w-full items-center justify-center gap-2 text-sm font-medium text-brand-hover after:absolute after:inset-0">
        <Maximize2 size={15} aria-hidden /> Enlarge example
      </button>
    </div>
    <dialog ref={dialog} aria-label={`${name} example`} onClose={() => setOpen(false)}
      className="m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-3xl rounded-lg bg-canvas backdrop:bg-black/40">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 bg-surface p-3">
        <h2 className="font-semibold">{name} example</h2>
        <Button variant="secondary" onClick={() => dialog.current?.close()}>Close</Button>
        <ActionLink href={href} prefetch={false}>Use {name}</ActionLink>
      </div>
      {open && <div className="@container [overflow-wrap:anywhere]"><ResumeViewer template={id} data={resumeMockData} /></div>}
    </dialog>
  </>;
}
