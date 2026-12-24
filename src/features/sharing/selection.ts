import { ids, titles } from "../resume/sections";
import type { Resume } from "../resume/schema";

export const choices = ["name", "email", "phone", "address", ...ids] as const;
export type Choice = typeof choices[number];
export const labels = { name: "Name", email: "Email", phone: "Phone", address: "Address", ...titles };
export type Kind = "private" | "portfolio";
export type Active = { id: string; kind: Kind; version: number };
export type Snapshot = { content: Resume; templateId: string };

// Never spread a private draft into a public object.
export function selectContent(data: Resume, selected: Choice[]): Resume {
  return {
    design: data.design, order: data.order,
    name: selected.includes("name") ? data.name : "",
    email: selected.includes("email") ? data.email : "",
    phone: selected.includes("phone") ? data.phone : "",
    address: selected.includes("address") ? data.address : "",
    summary: selected.includes("summary") ? data.summary : "",
    skills: selected.includes("skills") ? data.skills : [],
    education: selected.includes("education") ? data.education : [],
    experience: selected.includes("experience") ? data.experience : [],
    projects: selected.includes("projects") ? data.projects : undefined,
    languages: selected.includes("languages") ? data.languages : undefined,
    certifications: selected.includes("certifications") ? data.certifications : undefined,
    achievements: selected.includes("achievements") ? data.achievements : undefined,
  };
}

export function hasText(content: Resume) {
  return choices.some(key => {
    const field = content[key];
    if (typeof field === "string") return !!field.trim();
    return field?.some(row => typeof row === "string" ? row.trim() : Object.values(row).some(value => value?.trim()));
  });
}
