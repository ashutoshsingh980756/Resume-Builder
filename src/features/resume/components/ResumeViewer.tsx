import { templateRegistry } from "../templates";
import { resolveTemplate } from "../catalog";
import type { Resume } from "../schema";

export default function ResumeViewer({ template, data }: { template?: string | null; data: Resume }) {
  const Template = templateRegistry[resolveTemplate(template)];
  return <div className="font-document"><Template data={data} /></div>;
}
