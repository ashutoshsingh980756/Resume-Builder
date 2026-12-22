export const inputClass =
  "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-shadow";
export const labelClass = "block text-sm font-semibold text-gray-700 mb-1.5";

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
      <span className={compact ? "sr-only" : labelClass}>{label}</span>
      <input
        type={type}
        placeholder={compact ? label : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}
