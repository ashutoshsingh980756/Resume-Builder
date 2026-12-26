import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import { pdfClient } from "../pdfClient";
import type { Draft } from "../schema";
import { checkPages, type Page } from "./checks";

function draw(page: PDFPageProxy, canvas: HTMLCanvasElement, width: number) {
  const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
  canvas.width = width;
  canvas.height = Math.ceil(viewport.height);
  return page.render({ canvas, viewport });
}

async function inspect(page: PDFPageProxy): Promise<Page> {
  const { items } = await page.getTextContent();
  let text = "";
  for (const item of items) {
    if ("str" in item) text += item.str + (item.hasEOL ? "\n" : "");
  }
  if (text.trim()) return { text };
  // A scan with no text layer is different from an empty sheet.
  const canvas = document.createElement("canvas");
  await draw(page, canvas, 180).promise;
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
  return { text, blank: pixels.data.every(value => value > 248) };
}

export default function PdfReview({ file, draft, jump, tighten }: {
  file: Blob; draft: Draft; jump: (section: string) => void; tighten?: () => void;
}) {
  const [result, setResult] = useState<{ doc: PDFDocumentProxy; pages: Page[] }>();
  const [index, select] = useState(0);
  const [dismissed, dismiss] = useState<number[]>([]);
  const [failed, fail] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (failed) return;
    let stopped = false;
    let task: ReturnType<typeof import("pdfjs-dist").getDocument> | undefined;
    const timer = setTimeout(() => { if (!stopped) fail(true); }, 30000);
    async function read() {
      const [pdf, data] = await Promise.all([pdfClient(), file.arrayBuffer()]);
      if (stopped) return;
      task = pdf.getDocument({ data, stopAtErrors: true });
      const doc = await task.promise;
      const pages: Page[] = [];
      for (let i = 1; i <= doc.numPages && !stopped; i++) {
        const page = await doc.getPage(i);
        pages.push(await inspect(page));
        page.cleanup();
      }
      if (!stopped) setResult({ doc, pages });
    }
    void read().catch(() => { if (!stopped) fail(true); }).finally(() => clearTimeout(timer));
    return () => {
      stopped = true;
      clearTimeout(timer);
      void task?.destroy();
    };
  }, [file, failed]);

  useEffect(() => {
    if (!result || !canvas.current) return;
    const sheet = canvas.current;
    let cancelled = false;
    let render: ReturnType<typeof draw> | undefined;
    void result.doc.getPage(index + 1).then(page => {
      if (cancelled) return;
      render = draw(page, sheet, 1200);
      return render.promise;
    }).catch(() => { if (!cancelled) fail(true); });
    return () => {
      cancelled = true;
      render?.cancel();
      sheet.width = 0;
    };
  }, [result, index, failed]);

  if (failed) return <p role="alert">Inspection failed. You can still download the original PDF.</p>;
  if (!result) return <p role="status">Reading PDF pages…</p>;
  const { pages } = result;
  return <section className="space-y-3 text-sm">
    <div className="flex items-center justify-between gap-1">
      <button className="text-link disabled:opacity-50" disabled={!index} onClick={() => select(index - 1)}>Previous</button>
      <strong aria-live="polite">Page {index + 1} of {pages.length}</strong>
      <button className="text-link disabled:opacity-50" disabled={index === pages.length - 1} onClick={() => select(index + 1)}>Next</button>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <canvas key={index} role="img" aria-label={"PDF page " + (index + 1)} ref={canvas} className="w-full min-w-0 border border-line bg-white self-start" />
      <div className="min-w-0">
        <h3 className="font-semibold">Extracted text</h3>
        <p className="my-2 text-muted">Checked in this tab. Hiring systems may read columns and line breaks differently. This cannot predict an ATS result.</p>
        <pre tabIndex={0} className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line p-3 text-xs">{pages[index].text.trim() || "No text on this page."}</pre>
        {checkPages(draft, pages).map(({ message, page, section }, i) => dismissed.includes(i) ? null :
          <div key={i} className="mt-3 rounded-lg bg-brand-soft p-3">
            <p>{page !== undefined && <strong>Page {page + 1} · </strong>}{message}</p>
            <div className="mt-2 flex flex-wrap gap-3">
              {section && <button className="text-link" onClick={() => jump(section)}>Review {section}</button>}
              {page !== undefined && page !== index && <button className="text-link" onClick={() => select(page)}>View page {page + 1}</button>}
              <button className="text-link" onClick={() => dismiss([...dismissed, i])}>Dismiss</button>
            </div>
          </div>)}
        {tighten && <p className="mt-3"><button className="text-link" onClick={tighten}>Try tight spacing</button> · Saves a design change. Use Undo to restore it.</p>}
      </div>
    </div>
  </section>;
}
