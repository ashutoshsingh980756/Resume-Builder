import { z } from "zod";

export const maxDescriptionLength = 4000;
export const shortText = z.string().max(200);
export const description = z.string().max(maxDescriptionLength);
export const skills = z.array(z.string().max(100)).max(60);
