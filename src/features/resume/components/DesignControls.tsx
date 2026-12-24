import { defaults, designSchema, type Design } from "../design";

const labels = { font: "Font", size: "Body size", accent: "Heading color", margin: "A4 margins", spacing: "Section spacing" };

export default function DesignControls({ value = defaults, onChange }: {
  value?: Design; onChange: (next?: Design) => void;
}) {
  return <details className="mb-5 rounded-lg border border-line p-3">
    <summary className="cursor-pointer text-sm font-semibold">Design and page layout</summary>
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      {(Object.keys(labels) as (keyof Design)[]).map(key =>
        <label key={key} className="grid gap-1 text-sm">{labels[key]}
          <select className="min-h-11 rounded border border-line bg-surface px-2" value={value[key]}
            onChange={event => onChange({ ...value, [key]: event.target.value })}>
            {designSchema.shape[key].options.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>)}
    </div>
    <button type="button" className="text-link mt-3 min-h-10 text-sm" onClick={() => onChange()}>Reset design</button>
  </details>;
}
