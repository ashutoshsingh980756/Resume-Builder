import MonthField from "./MonthField";
import type { Experience } from "../../schema";
import AIAssistButton from "@/features/ai/AIAssistButton";
import { TextField } from "../fields";
import EntryList from "./EntryList";

const emptyExperience: Experience = {
  jobTitle: "", company: "", startDate: "", endDate: "", description: "", role: "",
};

type Props = {
  experience: Experience[];
  onChange: (items: Experience[]) => void;
  aiEnabled?: boolean;
};

export default function Experiences({ experience, onChange, aiEnabled }: Props) {
  return (
    <EntryList describe={item => [item.jobTitle, item.company].filter(Boolean).join(" · ")} title="Experience" items={experience} empty={emptyExperience} onChange={onChange}>
      {(job, update) => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField compact label="Job Title" value={job.jobTitle} onChange={jobTitle => update({ jobTitle })} />
            <TextField compact label="Company" value={job.company} onChange={company => update({ company })} />
            <MonthField label="Start date" value={job.startDate} onChange={startDate => update({ startDate })} />
            {job.endDate !== "Present" && (
              <MonthField label="End date" value={job.endDate} onChange={endDate => update({ endDate })} />
            )}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={job.endDate === "Present"}
                onChange={event => update({ endDate: event.target.checked ? "Present" : "" })} />
              I currently work here
            </label>
          </div>
          <TextField compact label="Role" value={job.role} onChange={role => update({ role })} />
          <div className="mb-2 space-y-2">
            <span className="text-xs font-medium text-gray-500">Description</span>
            {aiEnabled !== undefined && <AIAssistButton
              enabled={aiEnabled}
              entry={job}
              context={{
                type: "experience",
                existingText: job.description,
                jobTitle: job.jobTitle,
                company: job.company,
                role: job.role,
              }}
              onResult={description => update({ description })}
            />}
          </div>
          <textarea
            aria-label="Job description"
            className="field-control"
            rows={3}
            placeholder="What did you do in this role?"
            value={job.description}
            onChange={event => update({ description: event.target.value })}
          />
        </>
      )}
    </EntryList>
  );
}
