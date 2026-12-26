import type { Draft } from "../schema";
import { sectionOrder, titles } from "../sections";
import { templateRegistry } from "../templates";

export type Page = { text: string; blank?: boolean };
export type Warning = { message: string; section?: string; page?: number };

function compact(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[\s\u00ad\u200b]/gu, "");
}

export function checkPages({ content, templateId }: Draft, pages: Page[]) {
  const warnings: Warning[] = [];
  pages.forEach(({ text, blank }, page) => {
    if (blank) warnings.push({ page, message: "This page looks blank. Check for an unwanted page break." });
    else if (!text.trim()) warnings.push({ page, message: "No selectable text found. Image-only content may be missed by a parser." });
    else if (page > 0 && page === pages.length - 1 && compact(text).length < 150) {
      warnings.push({ page, message: "This last page has little text. Keep it if intentional or try tighter spacing." });
    }
  });
  const text = pages.map(p => p.text).join("\n");
  const full = compact(text);
  if (!full) return warnings;
  for (const field of ["name", "email", "phone", "address"] as const) {
    if (content[field].trim() && !full.includes(compact(content[field]))) {
      warnings.push({ section: "Personal", message: "We couldn’t find your " + field + " in the extracted text. Check the contact block." });
    }
  }
  const layout = templateRegistry[templateId];
  const lines = text.split("\n").map(compact);
  let last = -1;
  let previous = "";
  for (const id of sectionOrder(content.order ?? layout.order)) {
    const label = id === "summary" && layout.summary || titles[id];
    const position = lines.indexOf(compact(label));
    if (position < 0) continue;
    if (position < last) {
      warnings.push({ section: titles[id], message: label + " was read before " + previous +
        ". Compare the text with your intended order. A single column can help with sidebars." });
    } else {
      last = position;
      previous = label;
    }
  }
  return warnings;
}
