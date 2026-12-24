import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

type Props<T> = {
  title: string;
  items: T[];
  describe: (item: T) => string;
  empty: T;
  onChange: (items: T[]) => void;
  children: (item: T, update: (changes: Partial<T>) => void) => ReactNode;
};

export default function EntryList<T>({ title, items, empty, onChange, children, describe }: Props<T>) {
  function update(index: number, changes: Partial<T>) {
    const next = [...items];
    next[index] = { ...items[index], ...changes };
    onChange(next);
  }

  function move(index: number, offset: number) {
    const next = [...items];
    next.splice(index + offset, 0, ...next.splice(index, 1));
    onChange(next);
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <section id={"section-" + title} tabIndex={-1} className="scroll-mt-48 space-y-4 pb-5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        <button type="button" disabled={items.length >= 30} onClick={() => onChange([...items, { ...empty }])}
          className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg px-2.5 py-1 cursor-pointer">
          <Plus size={13} /> Add
        </button>
      </div>
      {!items.length && <p className="text-sm text-muted">{title === "Experience"
        ? "Add a job, internship or volunteer role. Start with your most recent work."
        : "Add a degree, certificate or course relevant to the role."}</p>}
      {items.map((item, index) => (
        <details key={index} open className="rounded-lg border border-line p-4 open:space-y-4">
          <summary className="break-words text-sm font-semibold">{describe(item) || title + " " + (index + 1)}</summary>
          {children(item, changes => update(index, changes))}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {items.length > 1 && <>
              <button type="button" className="text-link disabled:text-muted" disabled={!index}
                onClick={() => move(index, -1)}>Move up</button>
              <button type="button" className="text-link disabled:text-muted" disabled={index === items.length - 1}
                onClick={() => move(index, 1)}>Move down</button>
            </>}
            <button type="button" onClick={() => remove(index)}
              className="inline-flex items-center gap-1 min-h-11 text-sm text-danger hover:underline cursor-pointer">
              <Trash2 size={13} /> Remove
            </button>
          </div>
        </details>
      ))}
    </section>
  );
}
