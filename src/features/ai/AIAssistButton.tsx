"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";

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

export default function AIAssistButton({
  enabled,
  context,
  onResult,
}: {
  enabled: boolean;
  context: DescriptionInput;
  onResult: (text: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasExisting = Boolean(context.existingText?.trim());

  const label = hasExisting ? "Improve with AI" : "Write with AI";
  // Avoid overwriting edits made while waiting for Gemini.
  const latest = useRef({ context, onResult });
  useEffect(() => { latest.current = { context, onResult }; }, [context, onResult]);

  async function handleClick() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(context),
        signal: AbortSignal.timeout(20_000),
      });

      if (!res.ok) {
        setError(await requestError(res));
        return;
      }
      const text = await res.text();
      if (JSON.stringify(latest.current.context) !== JSON.stringify(context)) {
        setError("The details changed while writing. Try again.");
        return;
      }
      latest.current.onResult(text);
    } catch (err) {
      if (err instanceof DOMException && err.name === "TimeoutError") {
        setError("Timed out after 20s — check your network connection.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        title={enabled ? "Send these details to Google Gemini for writing help" : unavailableMessage}
        onClick={handleClick}
        disabled={!enabled || loading}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-hover hover:text-brand-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {loading ? (
          <Loader2 size={13} className="animate-spin" />
        ) : (
          <Sparkles size={13} />
        )}
        {loading ? "Writing..." : label}
      </button>
      {error && (
        <span className="inline-flex items-center gap-1 text-[11px] text-red-500">
          <AlertCircle size={11} /> {error}
        </span>
      )}
    </div>
  );
}
