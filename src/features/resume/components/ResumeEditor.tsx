"use client";
import { DatePickerProvider } from "@/components/providers/DatePickerProvider";
import type { Resume } from "@/features/resume/schema";
import Skills from "./edit/Skills";
import Experiences from "./edit/Experiences";
import Educations from "./edit/Educations";
import AIAssistButton, { unavailableMessage } from "@/features/ai/AIAssistButton";

import { inputClass, TextField } from "./fields";

type Props = {
  data: Resume;
  aiEnabled: boolean;
  onChange: (data: Resume) => void;
};

export default function ResumeEditor({ data, aiEnabled, onChange }: Props) {
  function update(changes: Partial<Resume>) {
    onChange({ ...data, ...changes });
  }

  return (
    <div className="space-y-6 divide-y divide-gray-200 [&>div]:pb-5">
      <div className="space-y-4">
        <TextField label="Full Name" value={data.name} onChange={name => update({ name })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField label="Email" type="email" value={data.email} onChange={email => update({ email })} />
          <TextField label="Phone" type="tel" value={data.phone} onChange={phone => update({ phone })} />
        </div>
        <TextField label="Address" value={data.address} onChange={address => update({ address })} />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-semibold text-gray-700" htmlFor="resume-summary">Summary</label>
          <AIAssistButton
            enabled={aiEnabled}
            context={{ type: "summary", existingText: data.summary, skills: data.skills }}
            onResult={summary => update({ summary })}
          />
        </div>
        {!aiEnabled && <p className="mb-2 text-xs text-slate-600">{unavailableMessage}</p>}
        <textarea
          id="resume-summary"
          value={data.summary}
          onChange={event => update({ summary: event.target.value })}
          rows={4}
          className={inputClass}
        />
      </div>
      <Skills skills={data.skills} onChange={skills => update({ skills })} />
      <Experiences aiEnabled={aiEnabled} experience={data.experience} onChange={experience => update({ experience })} />
      <DatePickerProvider>
        <Educations education={data.education} onChange={education => update({ education })} />
      </DatePickerProvider>
    </div>
  );
}
