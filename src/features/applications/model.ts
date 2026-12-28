import { designSchema } from "../resume/design";
import { z } from "zod";

export const statuses = ["Saved", "Applied", "Interviewing", "Offered", "Rejected"] as const;
const required = z.string().trim().min(1).max(180);
export const fields = z.strictObject({
  notes: z.string().max(8000).optional(),
  reminder: z.iso.datetime().nullable().optional(),
  letter: z.string().max(12000).optional(),
  letterFont: designSchema.shape.font.optional(),
  company: required, role: required, description: z.string().max(20000), status: z.enum(statuses),
});
export const identity = z.strictObject({ id: required, version: z.number().int().positive() });
const withSubmission = fields.extend({ submission: identity.optional() });
function validSubmission({ submission, status }: z.infer<typeof withSubmission>) {
  return !submission || status !== "Saved";
}
export const create = withSubmission.refine(validSubmission);
export const edit = withSubmission.extend(identity.shape).refine(validSubmission);
export type Entry = z.infer<typeof fields> & z.infer<typeof identity> & {
  resumeId: string | null; submitted: number | null; resume: { title: string; version: number } | null;
};
