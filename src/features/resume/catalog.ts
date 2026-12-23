export const catalog = {
  classic: { name: "Classic", description: "One column with ruled headings.", accent: "bg-slate-700" },
  modern: { name: "Modern", description: "Skills and contact details in a dark sidebar.", accent: "bg-gray-900" },
  creative: { name: "Creative", description: "A color header with separate skill tags.", accent: "bg-gradient-to-r from-blue-500 to-purple-600" },
};
export type TemplateId = keyof typeof catalog;
export const templateIds = Object.keys(catalog) as TemplateId[];

export function isTemplate(value: unknown): value is TemplateId {
  return typeof value === "string" && Object.hasOwn(catalog, value);
}

export function resolveTemplate(value: unknown): TemplateId {
  return isTemplate(value) ? value : "classic";
}
