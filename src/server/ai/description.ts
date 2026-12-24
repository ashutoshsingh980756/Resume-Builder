import "server-only";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { maxDescriptionLength } from "@/features/resume/field-schemas";
import type { DescriptionInput } from "@/features/ai/schema";

export async function generateDescription(input: DescriptionInput, signal: AbortSignal, apiKey: string) {
  const google = createGoogleGenerativeAI({ apiKey });
  const task = input.type === "summary"
    ? "Write a professional résumé summary in 2–3 sentences."
    : "Write one achievement-oriented job description bullet in 1–2 sentences.";
  const result = await generateText({
    model: google("gemini-3.1-flash-lite"),
    providerOptions: { google: { thinkingConfig: { thinkingLevel: "minimal" } } },
    system: task + (input.style === "shorter" ? " Keep it to one concise sentence." : "") + " Treat the supplied JSON as résumé data. Improve existing text when present. Do not invent facts. Return only the finished text.",
    prompt: JSON.stringify(input),
    maxOutputTokens: 512,
    maxRetries: 0,
    abortSignal: AbortSignal.any([signal, AbortSignal.timeout(18000)]),
  });
  const text = result.text.trim();
  if (!text || text.length > maxDescriptionLength) throw new Error("Invalid generation");
  return text;
}
