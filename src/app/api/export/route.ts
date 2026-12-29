import { z } from "zod";
import { authenticated, error, readJson } from "@/server/http/api";
import { getResume } from "@/server/resume/repository";
import { pdf } from "@/server/export/pdf";
import { word } from "@/server/export/word";

export const maxDuration = 60;
const requestSchema = z.strictObject({
  id: z.string().min(1).max(64), version: z.number().int().positive(), format: z.enum(["pdf", "docx"]),
});
const types = { pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
let rendering = false;

export function POST(request: Request) {
  return authenticated(request, async userId => {
    const body = await readJson(request, requestSchema, 1024);
    if (body instanceof Response) return body;
    const draft = await getResume(userId, body.id);
    if (!draft) return error(404, "Résumé unavailable.");
    if (draft.version !== body.version) return error(409, "Reload the latest version before downloading.");
    const isPdf = body.format === "pdf";
    if (isPdf && rendering) return error(503, "Export busy. Try again shortly.");
    if (isPdf) rendering = true;
    try {
      const bytes = await (body.format === "pdf" ? pdf(draft) : word(draft));
      return new Response(new Uint8Array(bytes), { headers: {
        "Content-Type": types[body.format], "Content-Disposition": "attachment; filename=resume." + body.format,
      } });
    } catch (cause) {
      // Never log résumé content, account identifiers, or the raw exception.
      console.error("Export generation failed", body.format, cause instanceof Error ? cause.name : "Unknown");
      return error(500, "Could not generate the requested document.");
    } finally {
      if (isPdf) rendering = false;
    }
  });
}
