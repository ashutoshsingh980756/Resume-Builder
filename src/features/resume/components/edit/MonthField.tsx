import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

type Props = { label: string; value: string; onChange: (date: string) => void };

export default function MonthField({ label, value, onChange }: Props) {
  // Preserve imported free text and year-only values until the user edits them.
  if (value && !/^\d{4}-\d{2}(-\d{2})?$/.test(value)) {
    return <label className="field-label">{label}
      <input className="field-control" maxLength={40} value={value} onChange={e => onChange(e.target.value)} />
    </label>;
  }
  return (
    <DatePicker label={label} views={["year", "month"]} format="MMM YYYY"
      value={value ? dayjs(value) : null}
      onChange={date => {
        if (!date) onChange("");
        else if (date.isValid()) onChange(date.format("YYYY-MM"));
      }}
      slotProps={{ textField: { fullWidth: true, size: "small" } }}
    />
  );
}
