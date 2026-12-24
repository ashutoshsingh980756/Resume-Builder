export const catalog = {
  classic: { name: "Classic", description: "One column with ruled headings.", accent: "bg-slate-700" },
  modern: { name: "Modern", description: "Skills and contact details in a dark sidebar.", accent: "bg-gray-900" },
  creative: { name: "Creative", description: "A color header with separate skill tags.", accent: "bg-gradient-to-r from-blue-500 to-purple-600" },
  executive: { name: "Executive", description: "A leadership profile with serif headings.", accent: "bg-stone-800" },
  developer: { name: "Developer", description: "Technical skills first, with a project focus.", accent: "bg-teal-800" },
  graduate: { name: "Graduate", description: "Lead with education and training.", accent: "bg-indigo-800" },
  minimal: { name: "Minimal", description: "A simple, unadorned single column.", accent: "bg-zinc-800" },
  compact: { name: "Compact", description: "Tighter spacing for longer work histories.", accent: "bg-sky-900" },
};
export type TemplateId = keyof typeof catalog;
export const templateIds = Object.keys(catalog) as TemplateId[];

export function isTemplate(value: unknown): value is TemplateId {
  return typeof value === "string" && Object.hasOwn(catalog, value);
}

export function resolveTemplate(value: unknown): TemplateId {
  return isTemplate(value) ? value : "classic";
}
