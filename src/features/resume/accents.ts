export const accents = ["Default", "Navy", "Forest", "Plum", "Charcoal", "Teal", "Blue", "Rust"] as const;
export type Accent = typeof accents[number];

export const accentColors = {
  Teal: "#126d72", Blue: "#195cba", Navy: "#193454", Plum: "#682c5b",
  Rust: "#a94d3d", Forest: "#115740", Charcoal: "#292929",
} satisfies Record<Exclude<Accent, "Default">, string>;

export function accentColor(accent?: Accent) {
  return accent && accent !== "Default" ? accentColors[accent] : undefined;
}

export function isAccent(value: unknown): value is Accent {
  return accents.some(accent => accent === value);
}
