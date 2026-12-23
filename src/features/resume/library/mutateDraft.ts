import type { SavedResume } from "../schema";

export type DraftIdentity = { owner: string; id: string; version: number };
export type Change = { type: "delete" } | { type: "rename"; title: string } | { type: "duplicate"; key: string };

export async function mutateDraft({ owner, id, version }: DraftIdentity, change: Change): Promise<Pick<Response, "ok" | "status">> {
  const path = "/api/resumes/" + id;
  const headers = { "X-Editor-Account": owner, "Content-Type": "application/json" };
  if (change.type === "delete") return fetch(path, { method: "DELETE", headers });

  const current = await fetch(path, { headers, cache: "no-store" });
  if (!current.ok) return current;
  const saved: SavedResume = await current.json();
  if (saved.version !== version) return { ok: false, status: 409 };
  const { content, templateId } = saved;
  if (change.type === "rename") {
    return fetch(path, {
      method: "PUT", headers,
      body: JSON.stringify({ content, templateId, version, title: change.title }),
    });
  }
  const title = ("Copy of " + saved.title).slice(0, 120).replace(/[\uD800-\uDBFF]$/, "").trimEnd();
  return fetch("/api/resumes", {
    method: "POST",
    headers: { ...headers, "Idempotency-Key": change.key },
    body: JSON.stringify({ content, templateId, title }),
  });
}
