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
  const group = target.closest("details");
  if (group) group.open = true;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}
