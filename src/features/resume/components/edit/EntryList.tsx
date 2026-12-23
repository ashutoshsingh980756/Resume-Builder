import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

type Props<T> = {
  title: string;
  items: T[];
  empty: T;
  onChange: (items: T[]) => void;
  children: (item: T, update: (changes: Partial<T>) => void) => ReactNode;
};

export default function EntryList<T>({ title, items, empty, onChange, children }: Props<T>) {
  function update(index: number, changes: Partial<T>) {
    const next = [...items];
    next[index] = { ...items[index], ...changes };
    onChange(next);
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        <button type="button" onClick={() => onChange([...items, empty])}
          className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg px-2.5 py-1 cursor-pointer">
          <Plus size={13} /> Add
        </button>
      </div>
      {items.map((item, index) => (
        <div key={index} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/60">
          {children(item, changes => update(index, changes))}
          <div className="text-right">
            <button type="button" onClick={() => remove(index)}
              className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-600 cursor-pointer">
              <Trash2 size={13} /> Remove
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
