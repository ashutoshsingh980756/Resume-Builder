import MonthField from "./MonthField";
import type { Education } from "../../schema";
import { TextField } from "../fields";
import EntryList from "./EntryList";

const emptyEducation: Education = {
  degree: "", institution: "", school: "", startDate: "", endDate: "", description: "",
};

type Props = { education: Education[]; onChange: (items: Education[]) => void };

export default function Educations({ education, onChange }: Props) {
  return (
    <EntryList describe={item => [item.degree, item.institution || item.school].filter(Boolean).join(" · ")} title="Education" items={education} empty={emptyEducation} onChange={onChange}>
      {(item, update) => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField compact label="Degree" value={item.degree} onChange={degree => update({ degree })} />
            <TextField compact label="Institution" value={item.institution} onChange={institution => update({ institution })} />
            <MonthField label="Start date" value={item.startDate} onChange={startDate => update({ startDate })} />
            <MonthField label="End date" value={item.endDate} onChange={endDate => update({ endDate })} />
          </div>
          <TextField compact label="School" value={item.school} onChange={school => update({ school })} />
          <textarea
            aria-label="Education description"
            className="field-control"
            rows={3}
            placeholder="Description (optional)"
            value={item.description ?? ""}
            onChange={event => update({ description: event.target.value })}
          />
        </>
      )}
    </EntryList>
  );
}
