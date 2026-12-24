import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

const margin = 12;
const pixelsPerMm = 96 / 25.4;
export const paper = {
  width: (210 - margin * 2) * pixelsPerMm,
  height: (297 - margin * 2) * pixelsPerMm,
};

export function useResumePrint(title: string) {
  const contentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef, documentTitle: title,
    pageStyle: `
      @page { size: A4; margin: ${margin}mm; }
      @media print {
        body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        body * { overflow: visible !important; overflow-wrap: anywhere; box-shadow: none !important; }
        h2, h3 { break-after: avoid; }
        section > div:has(h3) { break-inside: avoid; }
      }
    `, });

  return { contentRef, print };
}
