type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel";
  compact?: boolean;
};

export function TextField({ label, value, onChange, type = "text", compact }: TextFieldProps) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <input
        type={type}
        placeholder={compact && label === "Job Title" ? "Product designer" : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
        className="field-control"
      />
    </label>
  );
}
