import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

import { paperFor, type Design } from "./design";

export function useResumePrint(title: string, design?: Design) {
  const { margin } = paperFor(design);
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
