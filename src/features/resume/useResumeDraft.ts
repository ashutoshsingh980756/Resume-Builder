"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { contentSchema, draftSchema, type Draft, type SavedResume } from "./schema";

// A partially typed title or email is valid for tab recovery, never for the API.
const recoverySchema = draftSchema.extend({
  title: z.string().max(120),
  content: contentSchema.extend({ email: z.string().max(254) }),
});

function clear(key: string) {
  try { sessionStorage.removeItem(key); } catch { /* Storage is optional. */ }
}

export function useResumeDraft(initial: Draft | SavedResume, owner?: string) {
  const router = useRouter();
  const [key] = useState(() => owner ? "resume:" + owner + ":" +
    ("id" in initial ? initial.id : "new:" + initial.templateId + (initial.content.design?.accent ? ":" + initial.content.design.accent : "")) : "");
  const existing = "id" in initial;
  const [draft, setDraft] = useState<Draft>({
    title: initial.title, templateId: initial.templateId, content: initial.content,
  });
  const [record, setRecord] = useState("id" in initial ? { id: initial.id, version: initial.version } : null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [issuePath, setIssuePath] = useState<PropertyKey[]>();
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [retry, setRetry] = useState(0);
  const [paused, setPaused] = useState(false);
  const creation = useRef("");
  const latest = useRef(draft);
  const busy = useRef(false);
  const restored = useRef(false);

  useEffect(() => {
    if (!key || restored.current) return;
    restored.current = true;
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) || "null");
      if (!cached) return;
      const parsed = recoverySchema.safeParse(cached.draft);
      if (!parsed.success) return;
      creation.current = cached.creation;
      latest.current = parsed.data;
      setDraft(parsed.data);
      setDirty(true);
      if (cached.version !== record?.version) {
        setConflict(true);
        setMessage("A newer version exists. Copy any local changes before reloading.");
      } else setMessage("Recovered unsaved changes");
    } catch { clear(key); }
  }, [key, record]);

  useEffect(() => {
    if (!dirty || !key || conflict) return;
    creation.current ||= crypto.randomUUID();
    try {
      sessionStorage.setItem(key, JSON.stringify({ draft, version: existing ? record?.version : undefined, creation: creation.current }));
    } catch { /* Keep server saves available when storage is full or blocked. */ }
  }, [dirty, key, draft, record, conflict, existing]);

  // Local history covers the current editing session, independent of saved revisions.
  const undoStack = useRef<Draft[]>([]);
  const redoStack = useRef<Draft[]>([]);

  function change(fields: Partial<Draft>) {
    undoStack.current = [...undoStack.current.slice(-49), latest.current];
    redoStack.current = [];
    apply({ ...latest.current, ...fields });
  }

  function step(from: Draft[], to: Draft[]) {
    const snapshot = from.pop();
    if (!snapshot) return;
    to.push(latest.current);
    apply(snapshot);
  }

  function apply(snapshot: Draft) {
    latest.current = snapshot;
    setDraft(latest.current);
    setDirty(true);
    setIssuePath(undefined);
    setPaused(false);
    setRetry(0);
    if (!conflict) setMessage("Unsaved changes");
  }

  const save = useCallback(async () => {
    if (busy.current || conflict) return;
    const snapshot = latest.current;
    const result = draftSchema.safeParse(snapshot);
    if (!result.success) {
      const issue = result.error.issues[0];
      setIssuePath(issue.path);
      setMessage(`${issue.path.join(".")} — ${issue.message}`);
      setPaused(true);
      return;
    }
    busy.current = true;
    setSaving(true);
    setMessage("Saving…");
    if (!record && owner) creation.current ||= crypto.randomUUID();
    const headers = {
      "Content-Type": "application/json",
      ...(owner ? { "X-Editor-Account": owner } : {}),
      ...(!record && owner ? { "Idempotency-Key": creation.current } : {}),
    };
    try {
      const response = await fetch(record ? `/api/resumes/${record.id}` : "/api/resumes", {
        method: record ? "PUT" : "POST", headers,
        body: JSON.stringify({ ...result.data, version: record?.version }),
      });
      const body = await response.json();
      if (response.status >= 500) throw new Error();
      if (!response.ok) {
        setMessage(body.message || "Could not save changes.");
        setConflict(response.status === 409);
        setPaused(true);
        return;
      }
      if (body.replay) {
        // Keep retry edits and reconcile against the original insert only.
        setRecord({ id: body.id, version: 1 });
        setMessage("Checking recovered save…");
        setDirty(true);
        return;
      }
      setRecord({ id: body.id, version: body.version });
      setRetry(0);
      if (latest.current !== snapshot) return;
      if (key) clear(key);
      setDirty(false);
      setMessage("Saved");
      if (!("id" in initial)) router.replace(`/resumes/${body.id}/edit`);
      else router.refresh();
    } catch {
      setMessage("Could not confirm save. Retrying when connected.");
      setRetry(n => Math.min(5, n + 1));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }, [record, conflict, owner, initial, router, key]);

  const saveRef = useRef(save);
  useEffect(() => { saveRef.current = save; }, [save]);
  useEffect(() => {
    if (!dirty || !owner || saving || conflict || paused) return;
    const run = () => void saveRef.current();
    const timer = window.setTimeout(run, 1500 * 2 ** retry);
    window.addEventListener("online", run);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", run);
    };
  }, [dirty, owner, draft, saving, conflict, paused, retry]);

  function discard() {
    if (!window.confirm("Discard your unsaved changes?")) return;
    clear(key);
    if (record) window.location.replace(`/resumes/${record.id}/edit`);
    else window.location.reload();
  }

  return {
    draft, record, dirty, saving, message, issuePath, change, save, conflict, discard,
    canUndo: undoStack.current.length > 0, canRedo: redoStack.current.length > 0,
    undo: () => step(undoStack.current, redoStack.current),
    redo: () => step(redoStack.current, undoStack.current),
  };
}
