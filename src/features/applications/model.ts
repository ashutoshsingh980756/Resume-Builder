import { designSchema } from "../resume/design";
import { z } from "zod";

export const statuses = ["Applied", "Interviewing", "Offered", "Rejected"] as const;
const required = z.string().trim().min(1).max(180);
export const fields = z.strictObject({
  notes: z.string().max(8000).optional(),
  reminder: z.iso.datetime().nullable().optional(),
  letter: z.string().max(12000).optional(),
  letterFont: designSchema.shape.font.optional(),
  company: required, role: required, description: z.string().max(20000), status: z.enum(statuses),
});
export const create = fields.extend({ submission: z.strictObject({ id: required, version: z.number().int().positive() }).optional() });
export const identity = z.strictObject({ id: required, version: z.number().int().positive() });
export const edit = fields.extend(identity.shape);
export type Entry = Omit<z.infer<typeof edit>, "status"> & {
  status: z.infer<typeof edit>["status"] | "Saved";
  resumeId: string | null; submitted: number | null; resume: { title: string; version: number } | null;
};
