import type { Resume } from "../schema";

export type Edit = { text: string; accepted: boolean };
export type Edits = Record<string, Edit>;

export function tighten(line: string) {
  return line.trim().replace(/\s+/g, " ")
    .replace(/\bin order to\b/gi, "to")
    .replace(/\butilized\b/g, "used")
    .replace(/\bUtilized\b/g, "Used")
    .replace(/\ba total of (\d)/gi, "$1")
    .replace(/\bon a daily basis\b/gi, "daily")
    .replace(/\bon a weekly basis\b/gi, "weekly");
}

export function tailor(data: Resume, edits: Edits): Resume {
  return { ...data, experience: data.experience.map((job, i) => ({
    ...job, description: job.description.split("\n").map((line, j) => {
      const edit = edits[i + "-" + j];
      return edit?.accepted ? edit.text : line;
    }).join("\n"),
  })) };
}
