import type { Draft, Resume } from "./schema";

const sections: [string, (keyof Resume)[]][] = [
  ["personal details", ["name", "email", "phone", "address"]],
  ["section order", ["order"]], ["projects", ["projects"]], ["certifications", ["certifications"]],
  ["languages", ["languages"]], ["achievements", ["achievements"]],
  ["design", ["design"]],
  ["summary", ["summary"]], ["skills", ["skills"]], ["experience", ["experience"]], ["education", ["education"]],
];

export function changedSections(older: Draft, newer: Draft) {
  const changed = [];
  if (older.title !== newer.title) changed.push("title");
  if (older.templateId !== newer.templateId) changed.push("template");
  for (const [label, keys] of sections) {
    if (keys.some(key => JSON.stringify(older.content[key]) !== JSON.stringify(newer.content[key]))) changed.push(label);
  }
  return changed.length ? "Changes in the next save include " + changed.join(", ") + "." : "No changes in the next save.";
}
