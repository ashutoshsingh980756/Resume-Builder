import type { TemplateId } from "../catalog";

// A template key, drawn without loading private résumé content.
export default function TemplateThumbnail({ template, color }: { template: TemplateId; color?: string }) {
  const modern = template === "modern";
  const creative = template === "creative";
  const accent = color ?? {
    classic: "#334155", modern: "#193454", creative: "#6d42a2", executive: "#44403c",
    developer: "#115e59", graduate: "#3730a3", minimal: "#52525b", compact: "#0c4a6e",
  }[template];
  return (
    <svg aria-hidden="true" viewBox="0 0 100 130" className="h-full rounded-sm bg-white shadow-sm ring-1 ring-black/5">
      {template === "minimal" && <rect x="9" y="6" width="24" height="2" fill="#71717a" />}
      {template === "compact" && <rect x="8" y="7" width="84" height="2" fill="#0c4a6e" />}
      {template === "classic" && <path d="M10 26h80" stroke={color ?? "#94a3b8"} />}
      {template === "developer" && <rect x="9" y="7" width="3" height="17" fill={accent} />}
      {template === "graduate" && <rect x="6" y="5" width="88" height="21" fill="#e0e7ff" />}
      {template === "executive" && <path d="M10 25h80" stroke={accent} />}
      {modern && <rect width="30" height="130" fill={accent} />}
      {creative && <rect width="100" height="26" fill={color ?? "#6453c8"} />}
      <g transform={modern ? "translate(32 0) scale(.69 1)" : undefined}>
        <rect x={modern ? 10 : 26} y="10" width="48" height="5" rx="1" fill={creative ? "white" : accent} />
        <rect x={modern ? 10 : 17} y="19" width="66" height="2" fill={creative ? "#ddd6fe" : "#94a3b8"} />
        {(template === "compact" ? [29, 53, 77, 101] : [32, 62, 92]).map(y => (
          <g key={y} transform={`translate(10 ${y})`}>
            <rect width="32" height="3" fill={accent} />
            <path d="M0 9h80 M0 14h72 M0 19h54" stroke="#cbd5e1" strokeWidth="2" />
          </g>
        ))}
      </g>
      {modern && <path d="M6 20h18 M6 25h14 M6 44h18 M6 49h15 M6 54h12" stroke="#becfe4" strokeWidth="2" />}
    </svg>
  );
}
