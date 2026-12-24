import { z } from "zod";
import { isTemplate, type TemplateId } from "./catalog";
import { shortText, description, skills } from "./field-schemas";

import { designSchema } from "./design";

import { ids } from "./sections";

const dates = { startDate: z.string().max(40), endDate: z.string().max(40) };

const experienceSchema = z.strictObject({
  jobTitle: shortText,
  company: shortText,
  role: shortText,
  description,
  ...dates,
});

const educationSchema = z.strictObject({
  degree: shortText,
  institution: shortText,
  school: shortText,
  description: description.optional(),
  ...dates,
});

export const contentSchema = z.strictObject({
  order: z.array(z.enum(ids)).length(ids.length).refine(order => new Set(order).size === ids.length).optional(),
  projects: description.optional(),
  certifications: description.optional(),
  languages: description.optional(),
  achievements: description.optional(),
  design: designSchema.optional(),
  name: shortText,
  email: z.union([z.literal(""), z.email().max(254)]),
  phone: z.string().max(60),
  address: z.string().max(500),
  summary: description,
  skills,
  experience: z.array(experienceSchema).max(30),
  education: z.array(educationSchema).max(30),
});

export const maxDraftBytes = 128 * 1024;
export const draftSchema = z.strictObject({
  title: z.string().trim().min(1).max(120),
  templateId: z.custom<TemplateId>(isTemplate),
  content: contentSchema,
});
export const updateSchema = draftSchema.extend({ version: z.int().positive() });
export type Resume = z.infer<typeof contentSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type Draft = z.infer<typeof draftSchema>;
export type SavedResume = z.infer<typeof updateSchema> & { id: string };
