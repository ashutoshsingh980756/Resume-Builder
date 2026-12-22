import { Plus, X } from "lucide-react";

type Props = { skills: string[]; onChange: (skills: string[]) => void };

export default function Skills({ skills, onChange }: Props) {
  function updateSkill(index: number, value: string) {
    const next = [...skills];
    next[index] = value;
    onChange(next);
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700">Skills</h3>
      <div className="flex flex-wrap gap-2">
        {skills.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-1.5 bg-violet-50 border border-violet-100 rounded-full pl-3 pr-1.5 py-1"
          >
            <input
              type="text"
              placeholder="Skill"
              className="bg-transparent text-sm text-violet-800 focus:outline-none w-24"
              value={s}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button
              type="button"
              className="text-violet-400 hover:text-red-500 cursor-pointer transition-colors"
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
          onClick={() => onChange([...skills, ""])}
        >
          <Plus size={13} /> Add Skill
        </button>
      </div>
    </div>
  );
}
