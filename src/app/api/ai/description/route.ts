import { geminiApiKey } from "@/config/env.server";
import { descriptionSchema } from "@/features/ai/schema";
import { generateDescription } from "@/server/ai/description";
import { reserveGeneration } from "@/server/ai/quota";
import { authenticated, error, readJson } from "@/server/http/api";

function generationError(cause: unknown) {
  const failure = () => error(502, "Could not generate text.");
  if (!cause || typeof cause !== "object") return failure();

  if ("name" in cause && cause.name === "TimeoutError") {
    return error(504, "AI generation timed out.");
  }

  const status = "statusCode" in cause ? cause.statusCode : undefined;
  if (status === 503 || status === 429) {
    return Response.json({ code: "AI_BUSY", message: "AI is busy. Please try again later." }, { status: 503 });
  }

  const body = "responseBody" in cause ? cause.responseBody : undefined;
  if (typeof body === "string" && body.includes("API_KEY_INVALID")) {
    return Response.json({ code: "AI_KEY_REJECTED", message: "AI configuration error." }, { status: 502 });
  }
  return failure();
}

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const input = await readJson(request, descriptionSchema, 16 * 1024);
    if (input instanceof Response) return input;
    const apiKey = geminiApiKey();
    if (!apiKey) return error(503, "AI is unavailable.");
    if (!await reserveGeneration(userId)) return error(429, "Hourly AI limit reached.");
    try {
      return new Response(await generateDescription(input, request.signal, apiKey));
    } catch (cause) {
      return generationError(cause);
    }
  });
}
