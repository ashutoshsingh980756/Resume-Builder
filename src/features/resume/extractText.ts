import { maxText } from "./parseResume";

const limit = 2_000_000;

export async function extractText(file: File) {
  if (!file.size || file.size > limit) throw new Error("Select a non-empty file up to 2 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (/\.txt$/i.test(file.name) && (!file.type || file.type === "text/plain")) {
    if (bytes.length > maxText * 4) throw new Error("Use up to 60,000 characters.");
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      if (text.startsWith("%PDF-") || text.includes("\0")) throw new Error();
      return text;
    } catch { throw new Error("Use a valid UTF-8 plain text file."); }
  }
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf") ||
      String.fromCharCode(...bytes.subarray(0, 5)) !== "%PDF-") {
    throw new Error("Choose a text-based PDF or a UTF-8 .txt file.");
  }
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdf.getDocument({ data: bytes, stopAtErrors: true, disableFontFace: true });
  const timer = setTimeout(() => { void task.destroy(); }, 20000);
  try {
    const doc = await task.promise;
    if (doc.numPages > 20) throw new Error();
    let text = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const stream = page.streamTextContent().getReader();
      while (true) {
        const { done, value } = await stream.read();
        if (done) break;
        for (const item of value.items) {
          if ("str" in item) text += item.str + (item.hasEOL ? "\n" : " ");
          if (text.length > maxText) throw new Error();
        }
      }
      text += "\n";
      page.cleanup();
    }
    return text;
  } catch {
    throw new Error("Could not read this PDF. Use an unlocked text PDF up to 20 pages and 60,000 characters.");
  } finally {
    clearTimeout(timer);
    await task.destroy();
  }
}
