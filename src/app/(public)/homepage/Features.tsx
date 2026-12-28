"use client";

import { useState } from "react";
import { BriefcaseBusiness, ChevronRight, FileText, Search, Sparkles } from "lucide-react";

const examples = [
  { icon: Sparkles, title: "AI writing", summary: "Turn a rough note into a stronger bullet.",
    heading: "Experience", before: "Helped improve account setup.",
    result: "Tested account setup with 18 customers and reduced the process from nine screens to five.",
    hint: "Use only details you can verify. AI suggestions are optional and depend on availability." },
  { icon: Search, title: "Job matching", summary: "Compare your skills with the job description.",
    heading: "Product designer", before: "The role mentions Figma, prototyping and interviews.",
    result: "Your résumé mentions Figma and prototyping. Check whether you have an interview example to add.",
    hint: "Word matching can miss synonyms. It does not predict hiring decisions." },
  { icon: BriefcaseBusiness, title: "Application tracking", summary: "Keep interview notes and reminders together.",
    heading: "Studio North · Senior designer", before: "Applied with résumé version 3.",
    result: "Interview today at 3 PM", hint: "Bring the account setup case study." },
  { icon: FileText, title: "PDF review", summary: "See how the exported text reads.",
    heading: "Page 1 · Extracted text", before: "Mira Kapoor · Pune, India",
    result: "Summary → Experience → Education → Skills", hint: "Check the order and contact details before sending." },
];

export default function Features() {
  const [active, select] = useState(0);
  const example = examples[active];
  return <section className="page-width py-12" id="features">
    <h2 className="page-title">Tools for each application</h2>
    <div className="mt-7 grid items-center gap-6 md:grid-cols-2">
      <div>{examples.map(({ icon: Icon, title, summary }, i) =>
        <button key={title} type="button" aria-pressed={active === i} onClick={() => select(i)}
          className="flex w-full items-center gap-4 rounded-xl p-4 text-left hover:bg-canvas aria-pressed:bg-mint aria-pressed:text-teal">
          <Icon aria-hidden size={20} /><span className="flex-1 font-semibold">{title}
            <small className="block font-normal text-muted">{summary}</small></span><ChevronRight aria-hidden size={18} />
        </button>)}</div>
      <div className="rounded-2xl bg-brand-soft p-5 sm:p-9" aria-live="polite">
        <div className="rounded-xl bg-surface p-5 shadow-sm">
          <p className="text-sm font-medium text-teal">Sample · {example.title}</p>
          <h3 className="mt-4 text-lg font-semibold">{example.heading}</h3>
          <p className="mt-2 text-muted">{example.before}</p>
          <p className="my-4 border-l-4 border-teal bg-mint p-4">{example.result}</p>
          <p className="text-sm text-muted">{example.hint}</p>
        </div>
      </div>
    </div>
  </section>;
}
