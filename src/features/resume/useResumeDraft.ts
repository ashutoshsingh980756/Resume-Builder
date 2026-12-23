"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { draftSchema, type Draft, type SavedResume } from "./schema";

export function useResumeDraft(initial: Draft | SavedResume) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>({
    title: initial.title, templateId: initial.templateId, content: initial.content,
  });
  const [record, setRecord] = useState("id" in initial ? { id: initial.id, version: initial.version } : null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(fields: Partial<Draft>) {
    setDraft(previous => ({ ...previous, ...fields }));
    setDirty(true);
    setMessage("Unsaved changes");
  }

  async function save() {
    const result = draftSchema.safeParse(draft);
    if (!result.success) {
      const issue = result.error.issues[0];
      setMessage(`${issue.path.join(".")} — ${issue.message}`);
      return;
    }
    setSaving(true);
    setMessage("Saving…");
    try {
      const response = await fetch(record ? `/api/resumes/${record.id}` : "/api/resumes", {
        method: record ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.data, version: record?.version }),
      });
      const body = await response.json();
      if (!response.ok) {
        setMessage(body.message || "Could not save changes.");
        return;
      }
      setRecord({ id: body.id, version: body.version });
      setDirty(false);
      setMessage("Saved");
      if (!record) router.replace(`/resumes/${body.id}/edit`);
      else router.refresh();
    } catch {
      setMessage("Could not confirm save. Check your connection and dashboard.");
    } finally {
      setSaving(false);
    }
  }

  return { draft, record, dirty, saving, message, change, save };
}
