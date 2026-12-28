import { useState } from "react";
import type { Entry } from "./model";
import { localTime } from "./reminders";
import { Button } from "@/components/ui/Action";

export default function FollowUp({ entry, owner }: { entry: Entry | null; owner: string }) {
  const [letter, setLetter] = useState(entry?.letter ?? "");
  const [font, setFont] = useState(entry?.letterFont ?? "Default");
  const [time, setTime] = useState(localTime(entry?.reminder));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function draft() {
    if (!entry || (letter && !confirm("Replace this letter draft with a new suggestion?"))) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch("/api/applications/letter", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Editor-Account": owner },
        body: JSON.stringify({ id: entry.id, version: entry.version }),
      });
      if (!result.ok) throw new Error();
      const suggestion = await result.json();
      setLetter(suggestion.letter);
      setFont(suggestion.font);
    } catch {
      setMessage("Could not load the submitted version. Your draft is unchanged.");
    } finally { setBusy(false); }
  }

  return <div className="grid min-w-0 gap-4 sm:col-span-2">
    <label>Private notes<textarea className="field-control" rows={3} name="notes" defaultValue={entry?.notes} maxLength={8000} /></label>
    <div>
      <label>Interview reminder
        <input className="field-control" type="datetime-local" name="reminder" value={time} onChange={e => setTime(e.target.value)} />
      </label>
      <p className="text-sm text-muted">Upcoming reminders also appear on Overview · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
      {time && <Button variant="quiet" onClick={() => setTime("")}>Clear reminder</Button>}
    </div>
    <div>
      <h2 className="font-semibold">Cover letter</h2>
      <p className="my-2 text-sm text-muted">Save the application first to draft from the saved role and submitted résumé. The letter remains editable here even if you delete the résumé.</p>
      {entry?.resume && <Button variant="secondary" disabled={busy} onClick={draft}>
        {busy ? "Drafting…" : "Draft from submitted résumé"}
      </Button>}
      {message && <p role="alert">{message}</p>}
      <input type="hidden" name="letterFont" value={font} />
      <textarea aria-label="Cover letter" name="letter" readOnly={busy} className="field-control mt-3" rows={7}
        value={letter} maxLength={12000} onChange={e => setLetter(e.target.value)} />
      {letter && <details className="mt-2">
        <summary className="cursor-pointer text-sm font-semibold">Preview letter</summary>
        <div data-font={font} className="resume-sheet font-document my-3 border border-line p-5 whitespace-pre-wrap break-words">{letter}</div>
      </details>}
    </div>
  </div>;
}
