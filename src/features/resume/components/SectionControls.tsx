import { useRef, useState } from "react";
import { ArrowUp, ArrowDown, GripVertical } from "lucide-react";
import { extras, titles, moveSection, sectionOrder } from "../sections";
import type { Resume } from "../schema";
import { maxDescriptionLength } from "../field-schemas";
import { templateRegistry } from "../templates";
import type { TemplateId } from "../catalog";

export default function SectionControls({ data, template, update }: {
  data: Resume; template: TemplateId; update: (changes: Partial<Resume>) => void;
}) {
  const drag = useRef<number | null>(null);
  const [notice, announce] = useState("");
  const order = sectionOrder(data.order ?? templateRegistry[template].order);
  function move(from: number, to: number) {
    update({ order: moveSection(order, from, to) });
    announce(titles[order[from]] + " moved to position " + (to + 1));
  }
  return <details id="section-Extra" tabIndex={-1} className="scroll-mt-48 rounded-lg border border-line p-3">
    <summary className="cursor-pointer text-sm font-semibold">Extra sections and display order</summary>
    <p className="my-3 text-sm text-muted">Drag a row or use the arrows to change the printed order. Empty sections stay hidden. Custom order puts skills in the main column.</p>
    <ol>{order.map((id, i) => <li key={id} draggable className="flex items-center border-b border-line text-sm"
      onDragStart={e => { drag.current = i; e.dataTransfer.setData("text/plain", id); }}
      onDragEnd={() => { drag.current = null; }}
      onDragOver={e => e.preventDefault()}
      onDrop={e => { e.preventDefault(); if (drag.current !== null) move(drag.current, i); drag.current = null; }}>
      <GripVertical aria-hidden size={16} className="mr-1 cursor-grab text-muted" />
      <span className="flex-1">{titles[id]}</span>
      {[-1, 1].map(delta => <button key={delta} type="button" className="grid size-11 place-items-center disabled:opacity-25"
        disabled={!order[i + delta]} aria-label={"Move " + titles[id] + (delta < 0 ? " up" : " down")}
        onClick={() => move(i, i + delta)}>
        {delta < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
      </button>)}
    </li>)}</ol>
    <span className="sr-only" aria-live="polite">{notice}</span>
    <button type="button" className="text-link my-3 text-sm" onClick={() => { update({ order: undefined }); announce("Template order restored"); }}>Use template order</button>
    {extras.map(id => <div id={"section-" + titles[id]} tabIndex={-1} className="mt-2 scroll-mt-48" key={id}>
      {data[id] === undefined
        ? <button type="button" className="text-link min-h-10 text-sm" onClick={() => update({ [id]: "" })}>Add {titles[id]}</button>
        : <>
          <label className="field-label">{titles[id]}
            <textarea aria-label={titles[id]} className="field-control" rows={3} placeholder="One entry per line" maxLength={maxDescriptionLength}
              value={data[id]} onChange={event => update({ [id]: event.target.value })} />
          </label>
          <button type="button" className="text-link min-h-10 text-sm" onClick={() => update({ [id]: undefined })}>Remove {titles[id]}</button>
        </>}
    </div>)}
  </details>;
}
