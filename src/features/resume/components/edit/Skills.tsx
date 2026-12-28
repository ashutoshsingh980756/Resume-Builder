import { useState } from "react";
import { Plus, X } from "lucide-react";

type Props = { skills: string[]; onChange: (skills: string[]) => void };

export default function Skills({ skills, onChange }: Props) {
  const [error, setError] = useState("");
  function updateSkill(index: number, value: string) {
    const next = [...skills];
    next[index] = value;
    onChange(next);
  }

  return (
    <details open id="section-Skills" tabIndex={-1} className="scroll-mt-48 space-y-3 rounded-xl border border-line p-4">
      <summary className="font-semibold">Skills</summary>
      <p className="text-sm text-muted">Paste a list separated by commas or new lines into a skill field.</p>
      {error && <p role="alert" className="text-danger">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {skills.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 bg-brand-soft border border-line rounded-full pl-3 pr-1.5 py-1"
          >
            <input
              type="text"
              placeholder="Skill"
              aria-label={`Skill ${i + 1}`}
              maxLength={100}
              onPaste={event => {
                const parts = event.clipboardData.getData("text").split(/[,;\n]/).map(part => part.trim()).filter(Boolean);
                if (parts.length < 2) return;
                event.preventDefault();
                if (parts.length + skills.length - 1 > 60 || parts.some(part => part.length > 100)) {
                  setError("Use up to 60 skills with at most 100 characters each.");
                  return;
                }
                setError("");
                onChange([...skills.slice(0, i), ...parts, ...skills.slice(i + 1)]);
              }}
              className="bg-transparent text-sm text-brand-hover w-24"
              value={s}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button
              type="button"
              className="text-brand-hover hover:text-red-500 cursor-pointer transition-colors"
              aria-label="Remove skill"
              onClick={() => onChange(skills.filter((_, index) => index !== i))}
            >
              <X size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 border border-dashed border-gray-300 rounded-full px-3 py-1.5 cursor-pointer transition-colors"
          disabled={skills.length >= 60} onClick={() => onChange([...skills, ""])}
        >
          <Plus size={13} /> Add Skill
        </button>
      </div>
    </details>
  );
}
