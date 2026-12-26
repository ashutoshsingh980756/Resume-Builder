import type { Resume } from "../schema";
import { extras, titles } from "../sections";

const ignore = new Set(("a an as is it in to of at on by or be we us for are and the their this that who which " +
  "job role work will you your with have from has can our all must may years year experience skills " +
  "strong about looking team join ability required responsibilities requirements including using should " +
  "candidate candidates into other more than such well want need also good preferred knowledge").split(" "));

function words(text: string) {
  return text.match(/\.?[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*(?:\+\+|#)?/gu) ?? [];
}

export function compare(data: Resume, description: string) {
  const locations = new Map<string, string>();
  function add(section: string, text: string) {
    for (const word of words(text)) {
      const key = word.toLowerCase();
      if (!locations.has(key)) locations.set(key, section);
    }
  }
  add("Skills", data.skills.join(" "));
  add("Summary", data.summary);
  for (const id of ["experience", "education"] as const) {
    for (const item of data[id]) add(titles[id], Object.values(item).join(" "));
  }
  for (const id of extras) add(titles[id], data[id] ?? "");

  const counts = new Map<string, { term: string; count: number; section?: string }>();
  for (const term of words(description)) {
    const key = term.toLowerCase();
    if (ignore.has(key) || !/\p{L}/u.test(term) || (key.length < 3 && term === key)) continue;
    const entry = counts.get(key) ?? { term, count: 0, section: locations.get(key) };
    entry.count++;
    counts.set(key, entry);
  }
  const ranked = [...counts.values()].sort((a, b) => b.count - a.count);
  const tips: { section: string; message: string }[] = [];
  if (!data.name.trim() || !(data.email.trim() || data.phone.trim())) {
    tips.push({ section: "Personal", message: "Include your name and one way for a reader to contact you." });
  }
  if (!data.skills.some(s => s.trim())) tips.push({ section: "Skills", message: "List relevant skills you can demonstrate." });
  if (!data.summary.trim()) tips.push({ section: "Summary", message: "A short introduction can explain the role you are seeking." });
  function readability(section: string, text: string) {
    const long = text.split(/[.!?\n]/).find(s => words(s).length > 30);
    if (long) tips.push({ section, message: "Consider splitting this sentence of over 30 words for easier scanning. “" + long.trim().slice(0, 55) + "…”" });
  }
  readability("Summary", data.summary);
  data.experience.forEach((item, i) => {
    if (!item.description.trim()) tips.push({ section: "Experience", message: "Add an outcome for " + (item.jobTitle || "entry " + (i + 1)) + " so the reader sees your contribution." });
    readability("Experience", item.description);
  });
  return { matched: ranked.filter(t => t.section), missing: ranked.filter(t => !t.section), tips };
}
