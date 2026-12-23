"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Action";

// A4 with 12 mm margins on all sides. The browser makes the final break decisions.
const pixelsPerMm = 96 / 25.4;
const width = 186 * pixelsPerMm;
const height = 273 * pixelsPerMm;

export default function PaperPreview({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const [zoom, setZoom] = useState<number>();
  const [pages, setPages] = useState(1);
  const scale = zoom ?? fit;

  useEffect(() => {
    const box = viewport.current;
    const sheet = paper.current;
    if (!box || !sheet) return;
    const observer = new ResizeObserver(() => {
      if (!box.clientWidth) return;
      setFit(Math.min(1, box.clientWidth / width));
      setPages(Math.max(1, Math.ceil(sheet.scrollHeight / height)));
    });
    observer.observe(box);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm">
        <span>About {pages} {pages === 1 ? "page" : "pages"} · A4</span>
        <div className="flex items-center">
          <Button variant="quiet" aria-label="Zoom out" disabled={scale <= 0.25}
            onClick={() => setZoom(Math.max(0.25, scale - 0.1))}>−</Button>
          <span className="tabular-nums">{Math.round(scale * 100)}%</span>
          <Button variant="quiet" aria-label="Zoom in" disabled={scale >= 2}
            onClick={() => setZoom(Math.min(2, scale + 0.1))}>+</Button>
          <Button variant="quiet" onClick={() => setZoom(undefined)}>Fit</Button>
        </div>
      </div>
      <div ref={viewport} tabIndex={0} role="region" aria-label="Scrollable A4 preview"
        className="max-h-[68dvh] overflow-auto overscroll-contain">
        <div className="relative mx-auto overflow-hidden bg-white" style={{ width: width * scale, height: pages * height * scale }}>
          <div ref={paper} className="origin-top-left" style={{ width, transform: `scale(${scale})` }}>
            {children}
          </div>
          {Array.from({ length: pages - 1 }, (_, index) => (
            <div key={index} aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t border-dashed border-slate-500"
              style={{ top: height * scale * (index + 1) }} />
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-muted">
        Page breaks are estimates. Select Print, then Save as PDF. Check the final layout with A4 paper and browser headers and footers off.
      </p>
    </div>
  );
}
