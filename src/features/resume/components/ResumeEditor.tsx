"use client";
import { useEffect } from "react";
import { DatePickerProvider } from "@/components/providers/DatePickerProvider";
import type { Resume } from "@/features/resume/schema";
import { focusSection, sectionOrder, titles } from "../sections";
import { templateRegistry } from "../templates";
import SectionControls from "./SectionControls";
import type { TemplateId } from "../catalog";
import Skills from "./edit/Skills";
import Experiences from "./edit/Experiences";
import Educations from "./edit/Educations";
import AIAssistButton, { unavailableMessage } from "@/features/ai/AIAssistButton";

import { TextField } from "./fields";

type Props = {
  template?: TemplateId;
  data: Resume;
  aiEnabled?: boolean;
  onChange: (data: Resume) => void;
};

export default function ResumeEditor({ data, template = "classic", aiEnabled, onChange }: Props) {
  useEffect(() => {
    if (location.hash.startsWith("#section-")) focusSection(location.hash.slice(9));
  }, []);
  const outline = sectionOrder(data.order ?? templateRegistry[template].order)
    .filter(id => data[id] !== undefined).map(id => titles[id]);
  const sections = ["Personal", ...outline, "Extra"];
  const label = (section: string) => section === "Personal" ? "Personal details" :
    section === "Extra" ? "Manage sections" : section;
  function update(changes: Partial<Resume>) {
    onChange({ ...data, ...changes });
  }

  return (
    <div className="space-y-3 [&_summary]:cursor-pointer">
      <nav aria-label="Résumé sections" className="pb-4 text-sm">
        <select className="field-control sm:hidden" aria-label="Jump to section" value=""
          onChange={event => focusSection(event.target.value)}>
          <option value="" disabled>Jump to section</option>
          {sections.map(section => <option key={section} value={section}>{label(section)}</option>)}
        </select>
        <div className="hidden flex-wrap gap-x-4 gap-y-1 sm:flex">
          {sections.map(section => (
            <button type="button" className="text-link py-1" key={section}
              onClick={() => focusSection(section)}>{label(section)}</button>
          ))}
        </div>
      </nav>
      <details open id="section-Personal" tabIndex={-1} className="scroll-mt-48 space-y-4 rounded-xl border border-line p-4">
        <summary className="font-semibold">Personal details</summary>
        <p className="text-sm text-muted">Start with your name and a way to reach you. Leave out anything you don’t want to share.</p>
        <TextField label="Full Name" value={data.name} onChange={name => update({ name })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Email" type="email" value={data.email} onChange={email => update({ email })} />
          <TextField label="Phone" type="tel" value={data.phone} onChange={phone => update({ phone })} />
        </div>
        <TextField label="Address" value={data.address} onChange={address => update({ address })} />
      </details>
      <details open id="section-Summary" tabIndex={-1} className="scroll-mt-48 space-y-3 rounded-xl border border-line p-4">
        <summary className="font-semibold">Summary</summary>
        <div className="mb-2 space-y-2">
          <label className="sr-only" htmlFor="resume-summary">Summary</label>
          {aiEnabled !== undefined && <AIAssistButton
            enabled={aiEnabled}
            context={{ type: "summary", existingText: data.summary, skills: data.skills }}
            onResult={summary => update({ summary })}
          />}
        </div>
        {aiEnabled === false && <p className="mb-2 text-xs text-slate-600">{unavailableMessage}</p>}
        <textarea
          id="resume-summary"
          placeholder="Product designer with five years of experience simplifying checkout for small retailers."
          value={data.summary}
          onChange={event => update({ summary: event.target.value })}
          rows={4}
          className="field-control"
        />
      </details>
      <DatePickerProvider>
        <Experiences aiEnabled={aiEnabled} experience={data.experience} onChange={experience => update({ experience })} />
        <Educations education={data.education} onChange={education => update({ education })} />
      </DatePickerProvider>
      <Skills skills={data.skills} onChange={skills => update({ skills })} />
      <SectionControls template={template} data={data} update={update} />
    </div>
  );
}
