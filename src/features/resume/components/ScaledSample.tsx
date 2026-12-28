"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Render at document width so sidebar templates keep the same layout on phones.
export default function ScaledSample({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const page = ref.current;
    if (!page || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setScale(page.clientWidth / 680));
    observer.observe(page);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} aria-hidden className="relative aspect-[1/1.414] w-full overflow-hidden bg-white shadow-md">
    <div className="absolute top-0 left-0 w-[680px] origin-top-left [&_.resume-sheet>div]:min-h-[961px]" style={{ transform: `scale(${scale})` }}>{children}</div>
  </div>;
}
