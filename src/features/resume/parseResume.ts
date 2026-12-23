import type { Draft } from "./schema";

export const maxText = 60_000;

export function parseResume(text: string): Draft {
  if (!text.trim() || !/\p{L}/u.test(text)) throw new Error("No readable text. Scanned PDFs require OCR first.");
  if (text.length > maxText) throw new Error("Use up to 60,000 characters.");
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const sections = { contact: [], summary: [], skills: [], experience: [], education: [] } as Record<
    "contact" | "summary" | "skills" | "experience" | "education", string[]>;
  let section: keyof typeof sections = "contact";
  for (const line of lines) {
    const match = /^(summary|profile|professional summary|skills|technical skills|experience|work experience|professional experience|education)(?:\s*:\s*(.*))?$/i.exec(line);
    if (match) {
      const heading = match[1].toLowerCase();
      section = heading.endsWith("skills") ? "skills" : heading.endsWith("experience") ? "experience" :
        heading === "education" ? "education" : "summary";
      if (match[2]) sections[section].push(match[2]);
    } else sections[section].push(line);
  }
  const contact = sections.contact.join(" ");
  const email = contact.match(/[\w.+-]{1,64}@[\w.-]{1,190}\.[a-z]{2,63}/i)?.[0] ?? "";
  const phone = contact.match(/\+?\d[\d ().-]{6,24}\d/)?.[0] ?? "";
  const first = sections.contact[0]?.replace(/^name:\s*/i, "") ?? "";
  const name = /[@\d]/.test(first) ? "" : first;
  const summary = (sections.summary.length ? sections.summary :
    sections.contact.slice(name ? 1 : 0).filter(line => !(email && line.includes(email)) && !(phone && line.includes(phone)))).join("\n");
  const skills = sections.skills.join(",").split(/[,;•|]/).map(s => s.trim()).filter(Boolean);
  if (skills.length > 60) throw new Error("Use at most 60 skills. Edit the source and try again.");
  const work = sections.experience.join("\n");
  const study = sections.education.join("\n");
  return {
    title: name ? name.slice(0, 100) + " — résumé" : "Imported résumé", templateId: "classic",
    content: {
      name, email, phone, address: "", summary, skills,
      experience: work ? [{ jobTitle: "", company: "", role: "", description: work, startDate: "", endDate: "" }] : [],
      education: study ? [{ school: "", institution: "", degree: "", description: study, startDate: "", endDate: "" }] : [],
    },
  };
}
