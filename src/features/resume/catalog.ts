export const catalog = {
  classic: { category: "Simple", name: "Classic", description: "One column with ruled headings.", accent: "bg-slate-700" },
  modern: { category: "Contemporary", name: "Modern", description: "Skills and contact details in a dark sidebar.", accent: "bg-gray-900" },
  creative: { category: "Contemporary", name: "Creative", description: "A color header with separate skill tags.", accent: "bg-gradient-to-r from-blue-500 to-purple-600" },
  executive: { category: "Professional", name: "Executive", description: "A leadership profile with serif headings.", accent: "bg-stone-800" },
  developer: { category: "Professional", name: "Developer", description: "Technical skills first, with a project focus.", accent: "bg-teal-800" },
  graduate: { category: "Simple", name: "Graduate", description: "Lead with education and training.", accent: "bg-indigo-800" },
  minimal: { category: "Simple", name: "Minimal", description: "A simple, unadorned single column.", accent: "bg-zinc-800" },
  compact: { category: "Professional", name: "Compact", description: "Tighter spacing for longer work histories.", accent: "bg-sky-900" },
};
export type TemplateId = keyof typeof catalog;
export const templateIds = Object.keys(catalog) as TemplateId[];

export function isTemplate(value: unknown): value is TemplateId {
  return typeof value === "string" && Object.hasOwn(catalog, value);
}

export function resolveTemplate(value: unknown): TemplateId {
  return isTemplate(value) ? value : "classic";
}
