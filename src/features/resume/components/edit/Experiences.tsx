import type { Experience } from "../../schema";
import AIAssistButton from "@/features/ai/AIAssistButton";
import { inputClass, TextField } from "../fields";
import EntryList from "./EntryList";

const emptyExperience: Experience = {
  jobTitle: "", company: "", startDate: "", endDate: "", description: "", role: "",
};

type Props = {
  experience: Experience[];
  onChange: (items: Experience[]) => void;
  aiEnabled: boolean;
};

export default function Experiences({ experience, onChange, aiEnabled }: Props) {
  return (
    <EntryList title="Experience" items={experience} empty={emptyExperience} onChange={onChange}>
      {(job, update) => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField compact label="Job Title" value={job.jobTitle} onChange={jobTitle => update({ jobTitle })} />
            <TextField compact label="Company" value={job.company} onChange={company => update({ company })} />
            <TextField compact label="Start date" value={job.startDate} onChange={startDate => update({ startDate })} />
            <TextField compact label="End date" value={job.endDate} onChange={endDate => update({ endDate })} />
          </div>
          <TextField compact label="Role" value={job.role} onChange={role => update({ role })} />
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Description</span>
            <AIAssistButton
              enabled={aiEnabled}
              context={{
                type: "experience",
                existingText: job.description,
                jobTitle: job.jobTitle,
                company: job.company,
                role: job.role,
              }}
              onResult={description => update({ description })}
            />
          </div>
          <textarea
            aria-label="Job description"
            className={inputClass}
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
