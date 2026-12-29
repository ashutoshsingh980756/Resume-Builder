import { Document, ExternalHyperlink, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import type { SavedResume } from "@/features/resume/schema";
import { templateRegistry } from "@/features/resume/templates";
import { sectionOrder, titles } from "@/features/resume/sections";
import { accentColor } from "@/features/resume/accents";
import { paperFor } from "@/features/resume/design";

export function word({ content: data, templateId }: SavedResume) {
  const layout = templateRegistry[templateId];
  const accent = accentColor(data.design?.accent)?.slice(1);
  const paragraphs: Paragraph[] = [];
  function add(text = "", heading?: typeof HeadingLevel[keyof typeof HeadingLevel]) {
    const color = heading === HeadingLevel.HEADING_1 ? accent : undefined;
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      const children = line.split(/(https?:\/\/[^\s]+|[^\s@]+@[^\s@]+)/gi).filter(Boolean).map(part => {
        const url = /^https?:\/\//i.test(part) ? part : /^[^\s@]+@[^\s@]+$/.test(part) ? "mailto:" + part : "";
        return url ? new ExternalHyperlink({ link: url, children: [new TextRun({ text: part, style: "Hyperlink" })] }) : new TextRun({ text: part, color });
      });
      paragraphs.push(new Paragraph({ children, heading, keepNext: !!heading, spacing: { after: 100 } }));
    }
  }
  add(data.name, HeadingLevel.TITLE);
  add([data.email, data.phone, data.address].filter(Boolean).join(" | "));
  for (const id of sectionOrder(data.order ?? (layout.skills === "sidebar" ? ["skills"] : layout.order))) {
    const heading = id === "summary" ? layout.summary ?? titles[id] : titles[id];
    if (id === "experience" || id === "education") {
      const entries = data[id].filter(item => Object.values(item).some(value => value?.trim()));
      if (!entries.length) continue;
      add(heading, HeadingLevel.HEADING_1);
      for (const entry of entries) {
        const job = "company" in entry;
        add((job ? [entry.jobTitle, entry.company] : [entry.degree, entry.school]).filter(Boolean).join(" – "), HeadingLevel.HEADING_2);
        add([entry.startDate, entry.endDate].filter(Boolean).join(" – "));
        add(job ? entry.role : entry.institution);
        add(entry.description);
      }
    } else {
      const body = id === "skills" ? data.skills.filter(s => s.trim()).join(", ") : data[id];
      if (body?.trim()) { add(heading, HeadingLevel.HEADING_1); add(body); }
    }
  }
  const margin = Math.round(paperFor(data.design).margin * 1440 / 25.4);
  return Packer.toBuffer(new Document({ sections: [{
    properties: { page: { margin: { top: margin, bottom: margin, left: margin, right: margin } } },
    children: paragraphs,
  }] }));
}
