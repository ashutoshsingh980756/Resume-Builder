import { useState } from "react";

type Props = { filename: string; disabled: boolean; onFile: (file: File) => void };

export default function ImportFile({ filename, disabled, onFile }: Props) {
  const [dragging, setDragging] = useState(false);
  return (
    <div className={`rounded-lg border border-dashed p-5 ${dragging ? "border-brand bg-brand-soft" : "border-control"}`}
      onDragOver={event => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={event => {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer.files[0];
        if (!disabled && file) onFile(file);
      }}>
      <p className="mb-2 break-all font-medium">{filename || "Drop your résumé here"}</p>
      <label className="inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
        {filename ? "Replace file" : "Choose file"}
        <input aria-label="Résumé file" type="file" accept=".txt,.pdf" className="sr-only" disabled={disabled}
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onFile(file);
          }} />
      </label>
    </div>
  );
}
