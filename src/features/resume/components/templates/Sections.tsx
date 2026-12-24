import type { Resume } from "../../schema";
import type { Layout } from "../../templates";

type Props = { data: Resume; layout: Layout };

export function Contact({ data, layout }: Props) {
  const lines = [data.email, data.phone, data.address];
  return <>
    <h1 className={layout.name}>{data.name}</h1>
    {layout.skills === "sidebar"
      ? lines.map((line, i) => <p key={i} className={layout.contact}>{line}</p>)
      : <p className={layout.contact}>{lines.filter(Boolean).join(" | ")}</p>}
  </>;
}

export function Summary({ data, layout }: Props) {
  if (!data.summary.trim()) return null;
  return <section className={layout.section ?? "mb-4"}>
    <h2 className={layout.heading}>{layout.summary ?? "Summary"}</h2>
    <p>{data.summary}</p>
  </section>;
}

export function Skills({ data: { skills }, layout }: Props) {
  if (!skills.length) return null;
  if (layout.skills === "sidebar") return <>
    <h2 className="mt-6 font-semibold border-b border-gray-700 pb-1">Skills</h2>
    <ul className="mt-2 list-disc list-inside text-sm space-y-1">
      {skills.map((skill, i) => <li key={i}>{skill}</li>)}
    </ul>
  </>;
  return <section className={layout.order ? "mb-4" : undefined}>
    <h2 className={layout.heading}>Skills</h2>
    {layout.skills === "tags" ? <div className="flex flex-wrap gap-2 mt-2">
      {skills.map((skill, i) => <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">{skill}</span>)}
    </div> : <p>{skills.join(", ")}</p>}
  </section>;
}
