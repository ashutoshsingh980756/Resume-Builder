"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Action";

import type { DescriptionInput } from "./schema";

export const unavailableMessage = process.env.NODE_ENV === "development"
  ? "AI writing is off. Set GOOGLE_GENERATIVE_AI_API_KEY in .env.local and restart the dev server."
  : "AI writing is unavailable. You can still edit and save manually.";

async function requestError(response: Response) {
  switch (response.status) {
    case 401: return "Sign in again to use AI.";
    case 400:
    case 413: return "Shorten your text or skills list and try again.";
    case 429: return "Hourly AI limit reached.";
    case 504: return "AI took too long to respond. Please try again.";
    case 503: {
      const body = await response.json();
      return body.code === "AI_BUSY" ? "AI is busy. Please try again later." : unavailableMessage;
    }
    case 502: {
      const body = await response.json();
      if (body.code !== "AI_KEY_REJECTED") return "AI generation failed. Please try again.";
      return process.env.NODE_ENV === "development"
        ? "Google rejected the Gemini key. Replace GOOGLE_GENERATIVE_AI_API_KEY in .env.local and restart Next.js."
        : "AI writing needs attention from the site administrator.";
    }
    default: return "Unable to generate text. Please try again.";
  }
}

type Props = {
  enabled: boolean;
  context: DescriptionInput;
  entry?: object;
  onResult: (text: string) => void;
};

export default function AIAssistButton({ enabled, context, entry, onResult }: Props) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const [error, setError] = useState("");
  const [style, setStyle] = useState<"clear" | "shorter">("clear");
  const request = useRef(0);
  const signature = JSON.stringify(context);

  // Moving a job or changing any source field invalidates the proposal.
  useEffect(() => {
    const current = request.current;
    setSuggestion("");
    setLoading(false);
    setError("");
    return () => { request.current = current + 1; };
  }, [signature, entry, enabled]);

  async function generate() {
    const version = request.current;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...context, style }),
        signal: AbortSignal.timeout(20_000),
      });
      const message = response.ok ? await response.text() : await requestError(response);
      if (request.current !== version) return;
      if (response.ok) setSuggestion(message);
      else setError(message);
    } catch {
      if (request.current === version) setError("Couldn’t get a suggestion. Check your connection and try again.");
    } finally {
      if (request.current === version) setLoading(false);
    }
  }

  const label = context.existingText?.trim() ? "Improve with AI" : "Write with AI";
  return (
    <div className="min-w-0 text-sm">
      {enabled && (
        <p className="mb-1 text-xs text-muted">
          {context.type === "summary"
            ? "Writing help sends your summary and skills to Google Gemini."
            : "Writing help sends this job’s title, company, role and description to Google Gemini."}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {enabled && <select className="min-h-11 rounded-lg border border-control px-2" aria-label="Writing style"
          disabled={loading} value={style} onChange={event => setStyle(event.target.value === "shorter" ? "shorter" : "clear")}>
          <option value="clear">Clarify</option>
          <option value="shorter">Shorten</option>
        </select>}
        <button type="button" onClick={generate} disabled={!enabled || loading}
          className="min-h-11 font-medium text-brand-hover disabled:text-muted">
          {loading ? "Writing…" : suggestion ? "Try again" : label}
        </button>
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
      {suggestion && <div className="my-3 rounded-lg border border-line bg-canvas p-3">
        <p className="font-medium">Suggested wording</p>
        <p role="status" className="my-3 whitespace-pre-wrap [overflow-wrap:anywhere]">{suggestion}</p>
        <p className="mb-2 text-xs text-muted">Check the details before using this text.</p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={loading} onClick={() => { onResult(suggestion); setSuggestion(""); }}>Use suggestion</Button>
          <Button variant="quiet" disabled={loading} onClick={() => { setSuggestion(""); setError(""); }}>Dismiss</Button>
        </div>
      </div>}
    </div>
  );
}
