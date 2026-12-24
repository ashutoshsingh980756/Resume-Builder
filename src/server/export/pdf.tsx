import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import type { SavedResume } from "@/features/resume/schema";
import { pageStyle } from "@/features/resume/design";
import ResumeViewer from "@/features/resume/components/ResumeViewer";

async function launch() {
  if (process.platform !== "linux") {
    return chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });
  }
  const { default: binary } = await import("@sparticuz/chromium");
  return chromium.launch({ args: binary.args, executablePath: await binary.executablePath() });
}

export async function pdf(draft: SavedResume) {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const css = await readFile(join(process.cwd(), "resume-export.css"), "utf8");
  const html = renderToStaticMarkup(<div className="@container [overflow-wrap:anywhere]">
    <ResumeViewer template={draft.templateId} data={draft.content} />
  </div>);
  const browser = await launch();
  try {
    const page = await browser.newPage({ javaScriptEnabled: false, serviceWorkers: "block" });
    await page.route("**/*", route => route.abort());
    await page.emulateMedia({ media: "print" });
    await page.setContent("<!doctype html><meta charset=utf-8><style>" + css + pageStyle(draft.content.design) + "</style>" + html);
    // Add PDF link annotations without making the editor or gallery interactive.
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodes: Node[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const pieces = (node.textContent ?? "").split(/(https?:\/\/[^\s]+|[^\s@]+@[^\s@]+)/gi);
        if (pieces.length < 2) continue;
        const fragment = document.createDocumentFragment();
        pieces.forEach((value, index) => {
          if (index % 2 === 0) fragment.append(value);
          else {
            const link = document.createElement("a");
            link.href = /^https?:\/\//i.test(value) ? value : "mailto:" + value;
            link.textContent = value;
            fragment.append(link);
          }
        });
        node.parentNode?.replaceChild(fragment, node);
      }
    });
    return await page.pdf({ format: "A4", preferCSSPageSize: true, printBackground: true });
  } finally { await browser.close(); }
}
