export const accents = ["Default", "Navy", "Forest", "Plum", "Charcoal", "Teal", "Blue", "Rust"] as const;
export type Accent = typeof accents[number];

export function isAccent(value: unknown): value is Accent {
  return accents.some(accent => accent === value);
}
