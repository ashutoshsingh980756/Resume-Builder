export const extras = ["projects", "certifications", "languages", "achievements"] as const;
export const ids = ["summary", "experience", "education", "skills", ...extras] as const;
export type SectionId = typeof ids[number];
export const titles: Record<SectionId, string> = {
  summary: "Summary", experience: "Experience", education: "Education", skills: "Skills",
  projects: "Projects", certifications: "Certifications", languages: "Languages", achievements: "Achievements",
};

export function sectionOrder(preferred: readonly SectionId[] = []) {
  return Array.from(new Set([...preferred, ...ids]));
}

export function moveSection(order: SectionId[], from: number, to: number) {
  const next = order.slice();
  if (from >= 0 && from < next.length && to >= 0 && to < next.length) {
    next.splice(to, 0, ...next.splice(from, 1));
  }
  return next;
}

export function focusSection(name: string) {
  const target = document.getElementById("section-" + name);
  if (!target) return;
  const group = target.closest("details") ?? target.querySelector("details");
  if (group) group.open = true;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

// Keep validation non-disruptive during autosave. Jump only on explicit request.
export function focusIssue(path: PropertyKey[]) {
  if (path[0] === "title") return document.getElementById("draft-title")?.focus();
  const [, key, index, field] = path;
  const section = ids.find(id => id === key);
  const name = section ? titles[section] : "Personal";
  focusSection(name);
  const container = document.getElementById("section-" + name);
  if (!container) return;
  const row = typeof index === "number" ? container.querySelectorAll("details details")[index] : undefined;
  if (row instanceof HTMLDetailsElement) row.open = true;
  const labels: Record<string, string> = {
    name: "Full Name", email: "Email", phone: "Phone", address: "Address", jobTitle: "Job Title",
    company: "Company", role: "Role", degree: "Degree", school: "School", institution: "Institution",
  };
  const scope = row ?? container;
  const label = labels[String(field ?? key)];
  const input = label
    ? Array.from(scope.querySelectorAll("label")).find(item => item.textContent?.trim() === label)?.control
    : scope.querySelector<HTMLElement>("textarea") ?? scope.querySelectorAll("input")[Number(index ?? 0)];
  input?.focus();
  input?.scrollIntoView({ block: "center" });
}
