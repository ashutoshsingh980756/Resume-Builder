import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

import { pageStyle, type Design } from "./design";

export function useResumePrint(title: string, design?: Design) {
  const contentRef = useRef<HTMLDivElement>(null);
  const print = useReactToPrint({ contentRef, documentTitle: title,
    pageStyle: pageStyle(design),
  });
  return { contentRef, print };
}
