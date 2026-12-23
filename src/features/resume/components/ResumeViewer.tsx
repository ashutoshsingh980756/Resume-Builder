import { templateRegistry } from "../templates";
import { resolveTemplate } from "../catalog";
import type { Resume } from "../schema";

export default function ResumeViewer({ template, data }: { template?: string | null; data: Resume }) {
  const Template = templateRegistry[resolveTemplate(template)];
  const visible = {
    ...data,
    skills: data.skills.filter(skill => skill.trim()),
    experience: data.experience.filter(item => Object.values(item).some(value => value?.trim())),
    education: data.education.filter(item => Object.values(item).some(value => value?.trim())),
  };
  return <div className="font-document"><Template data={visible} /></div>;
}
