import { z } from "zod";

export const designSchema = z.strictObject({
  font: z.enum(["Default", "Sans", "Serif", "Mono"]),
  size: z.enum(["Default", "Small", "Large"]),
  accent: z.enum(["Default", "Navy", "Forest", "Plum", "Charcoal"]),
  margin: z.enum(["Default", "Narrow", "Wide"]),
  spacing: z.enum(["Default", "Tight", "Relaxed"]),
});
export type Design = z.infer<typeof designSchema>;
export const defaults: Design = {
  font: "Default", size: "Default", accent: "Default", margin: "Default", spacing: "Default",
};

export function paperFor(design?: Design) {
  const margin = { Default: 12, Narrow: 9, Wide: 18 }[design?.margin ?? "Default"];
  const px = 96 / 25.4;
  return { margin, width: (210 - 2 * margin) * px, height: (297 - 2 * margin) * px };
}

export function pageCount(height: number, available: number) {
  return Math.max(1, Math.ceil(height / Math.round(available)));
}

export function pageStyle(design?: Design) {
  const { margin } = paperFor(design);
  return `
      @page { size: A4; margin: ${margin}mm; }
      @media print {
        body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        body * { overflow: visible !important; overflow-wrap: anywhere; box-shadow: none !important; }
        h2, h3 { break-after: avoid; }
        section > div:has(h3) { break-inside: avoid; }
      }
    `;
}
