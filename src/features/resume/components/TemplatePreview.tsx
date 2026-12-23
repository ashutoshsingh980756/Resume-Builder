"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/Action";

export default function TemplatePreview({ name, children }: { name: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sample = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const box = sample.current;
    if (!box) return;
    const observer = new ResizeObserver(() => setScale(box.clientWidth / 700));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div
        className="rounded-lg bg-canvas p-4 text-left hover:ring-1 hover:ring-brand"
        >
        <div ref={sample} aria-hidden="true" className="block aspect-[3/4] overflow-hidden bg-white shadow-sm">
          <div className="w-[700px] origin-top-left" style={{ transform: `scale(${scale})` }}>
            {children}
          </div>
        </div>
        <button type="button" aria-haspopup="dialog" aria-label={`Preview ${name}`}
          onClick={() => dialog.current?.showModal()} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm font-medium text-brand-hover">
          <Maximize2 size={15} /> Enlarge example
        </button>
      </div>
      <dialog ref={dialog} aria-label={`${name} example`}
        className="m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-3xl rounded-lg bg-canvas backdrop:bg-black/40">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-surface px-4 py-2">
          <h2 className="font-semibold">{name} example</h2>
          <Button variant="secondary" onClick={() => dialog.current?.close()}>Close</Button>
        </div>
        <div className="@container [overflow-wrap:anywhere]">{children}</div>
      </dialog>
    </>
  );
}
