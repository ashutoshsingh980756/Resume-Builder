import { z } from "zod";
import { shortText, description, skills } from "../resume/field-schemas";
export const descriptionSchema = z.strictObject({
  type: z.enum(["summary", "experience"]),
  style: z.enum(["clear", "shorter"]).optional(),
  existingText: description.optional(),
  jobTitle: shortText.optional(),
  company: shortText.optional(),
  role: shortText.optional(),
  skills: skills.optional(),
});
export type DescriptionInput = z.infer<typeof descriptionSchema>;
