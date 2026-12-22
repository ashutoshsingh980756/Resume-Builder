import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import type { Education } from "../../schema";
import { inputClass, TextField } from "../fields";
import EntryList from "./EntryList";

const emptyEducation: Education = {
  degree: "", institution: "", school: "", startDate: "", endDate: "", description: "",
};

type DateProps = { label: string; value: string; onChange: (value: string) => void };

function EducationDate({ label, value, onChange }: DateProps) {
  return (
    <DatePicker
      label={label}
      value={value ? dayjs(value) : null}
      onChange={date => onChange(date?.isValid() ? date.format("YYYY-MM-DD") : "")}
      slotProps={{ textField: { size: "small", fullWidth: true } }}
    />
  );
}

type Props = { education: Education[]; onChange: (items: Education[]) => void };

export default function Educations({ education, onChange }: Props) {
  return (
    <EntryList title="Education" items={education} empty={emptyEducation} onChange={onChange}>
      {(item, update) => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TextField compact label="Degree" value={item.degree} onChange={degree => update({ degree })} />
            <TextField compact label="Institution" value={item.institution} onChange={institution => update({ institution })} />
            <EducationDate label="Start date" value={item.startDate} onChange={startDate => update({ startDate })} />
            <EducationDate label="End date" value={item.endDate} onChange={endDate => update({ endDate })} />
          </div>
          <TextField compact label="School" value={item.school} onChange={school => update({ school })} />
          <textarea
            aria-label="Education description"
            className={inputClass}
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
