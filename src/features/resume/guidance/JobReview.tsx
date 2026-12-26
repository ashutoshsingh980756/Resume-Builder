import { useMemo, useState } from "react";
import { focusSection } from "../sections";
import RoleCopy from "./RoleCopy";
import type { Draft } from "../schema";
import { compare } from "./compare";

export default function JobReview({ draft, owner, onJump }: { draft: Draft; owner?: string; onJump: () => void }) {
  const data = draft.content;
  const [description, setDescription] = useState("");
  const { matched, missing, tips } = useMemo(() => compare(data, description), [data, description]);
  return <section onClick={event => {
    const target = event.target;
    if (!(target instanceof HTMLAnchorElement) || !target.hash.startsWith("#section-")) return;
    event.preventDefault();
    onJump();
    requestAnimationFrame(() => focusSection(target.hash.slice(9)));
  }} className="mb-5 rounded-lg border border-line p-3 text-sm">
    <h2 className="font-semibold">Compare with a job description</h2>
    <p className="my-2 text-muted">This comparison runs in your browser. The posting is cleared when you leave.</p>
    <textarea aria-label="Job posting" className="field-control" rows={5} maxLength={20000}
      placeholder="Paste the responsibilities and requirements" value={description} onChange={e => setDescription(e.target.value)} />
    {description.trim() && <>
      <button type="button" className="text-link my-2" onClick={() => setDescription("")}>Clear posting</button>
      <p className="text-muted">Up to 12 exact terms per group, most frequent first. Counts show mentions in the posting. Synonyms may differ.</p>
      <h3 className="mt-4 font-semibold">Found in your résumé</h3>
      <ul>{matched.slice(0, 12).map(({ term, count, section }) => <li key={term} className="break-words">
        {term} ({count}) · <a className="text-link" href={"#section-" + section}>{section}</a>
      </li>)}</ul>
      {!matched.length && <p>No exact matches yet.</p>}
      <h3 className="mt-4 font-semibold">Terms to review</h3>
      <p className="break-words">{missing.slice(0, 12).map(t => t.term + " (" + t.count + ")").join(", ") || "No additional terms found."}</p>
      <p className="text-muted">Only add a missing term to <a className="text-link" href="#section-Skills">Skills</a> if it reflects your experience.</p>
    </>}
    {!!tips.length && <h3 className="mt-4 font-semibold">Writing checks</h3>}
    <ul>{tips.map(({ section, message }, index) => <li key={index} className="mt-2 break-words">
      <a href={"#section-" + section} className="text-link">{section}</a> · {message}
    </li>)}</ul>
    {owner ? <RoleCopy draft={draft} owner={owner} terms={matched.slice(0, 8).map(t => t.term)} />
      : <p className="mt-3 text-muted">Save your résumé to create a role-specific copy.</p>}
  </section>;
}
