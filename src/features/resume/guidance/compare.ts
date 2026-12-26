import type { Resume } from "../schema";
import { extras, titles } from "../sections";

const ignore = new Set(("a an as is it in to of at on by or be we us for are and the their this that who which " +
  "job role work will you your with have from has can our all must may years year experience skills " +
  "strong about looking team join ability required responsibilities requirements including using should " +
  "candidate candidates into other more than such well want need also good preferred knowledge").split(" "));

const token = /\.?[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*(?:\+\+|#)?/gu;
function words(text: string) {
  return text.match(token) ?? [];
}

export type Tip = {
  section: string; message: string;
  index?: number; start?: number; passage?: string;
};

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
  const tips: Tip[] = [];
  if (!data.name.trim() || !(data.email.trim() || data.phone.trim())) {
    tips.push({ section: "Personal", index: data.name.trim() ? 1 : 0, message: "Include your name and one way for a reader to contact you." });
  }
  if (!data.skills.some(s => s.trim())) tips.push({ section: "Skills", message: "List relevant skills you can demonstrate." });
  if (!data.summary.trim()) tips.push({ section: "Summary", message: "A short introduction can explain the role you are seeking." });
  const seen = new Set<string>();
  function review(section: string, text: string, index = 0) {
    for (const part of text.matchAll(/(?:[^.!?\n•]|\.(?=[\p{L}\p{N}]))+/gu)) {
      const passage = part[0].trim();
      if (!passage) continue;
      const start = part.index + part[0].indexOf(passage);
      const target = { section, index, start, passage };
      const tokens = words(passage);
      const key = tokens.join(" ").toLowerCase();
      if (tokens.length >= 3 && seen.has(key)) {
        tips.push({ ...target, message: "This phrase appears earlier. What was different about this contribution?" });
      } else if (/^(?:[-*–]\s*)?(?:i\s+)?(?:responsible for|worked on|helped (?:with|out)|assisted with|involved in)\b/i.test(passage)) {
        tips.push({ ...target, message: "This opening is vague. What did you personally do and what changed?" });
      } else if (tokens.length > 30) {
        tips.push({ ...target, message: "Consider splitting this sentence of over 30 words for easier scanning." });
      }
      seen.add(key);
    }
  }
  review("Summary", data.summary);
  data.experience.forEach((item, index) => {
    if (!item.description.trim()) tips.push({ section: "Experience", index, message: "Add an outcome for " + (item.jobTitle || "this entry") + " so the reader sees your contribution." });
    review("Experience", item.description, index);
  });
  const evidence = new Set(words([...data.experience.map(job => job.description), data.projects, data.achievements]
    .join(" ")).map(word => word.toLowerCase()));
  for (const { term, section } of ranked.filter(t => t.section).slice(0, 12)) {
    if ((section !== "Skills" && section !== "Summary") || evidence.has(term.toLowerCase())) continue;
    const fields = section === "Skills" ? data.skills : [data.summary];
    fields.some((field, index) => {
      const hit = [...field.matchAll(token)].find(word => word[0].toLowerCase() === term.toLowerCase());
      if (!hit) return false;
      tips.push({ section, index, start: hit.index, passage: hit[0],
        message: "No exact mention in job descriptions, projects or achievements. If relevant, describe a real example of using this skill." });
      return true;
    });
  }
  return { matched: ranked.filter(t => t.section), missing: ranked.filter(t => !t.section), tips };
}
