import { z } from "zod";

export const statuses = ["Applied", "Interviewing", "Offered", "Rejected"] as const;
const required = z.string().trim().min(1).max(180);
export const fields = z.strictObject({
  company: required, role: required, description: z.string().max(20000), status: z.enum(statuses),
});
export const create = fields.extend({ submission: z.strictObject({ id: required, version: z.number().int().positive() }).optional() });
export const identity = z.strictObject({ id: required, version: z.number().int().positive() });
export const edit = fields.extend(identity.shape);
export type Entry = z.infer<typeof edit> & {
  resumeId: string | null; submitted: number | null; resume: { title: string; version: number } | null;
};
