import { useState } from "react";

export default function DateInputWithPlaceholder({
  label,
  value,
  onChange,
  id,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  id: string;
}) {
  const [inputType, setInputType] = useState<"text" | "date">(
    value ? "date" : "text",
  );

  return (
    <input
      type={inputType}
      value={value}
      placeholder={label} // Shows "Start date" or "End date" when empty
      onFocus={() => setInputType("date")}
      onBlur={() => {
        if (!value) setInputType("text");
      }}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none"
      id={id}
    />
  );
}
