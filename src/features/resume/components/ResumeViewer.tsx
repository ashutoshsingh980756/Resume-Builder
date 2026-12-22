import { templateRegistry } from "../templates";
import { resolveTemplate } from "../catalog";
import type { Resume } from "../schema";

export default function ResumeViewer({ template, data }: { template?: string | null; data: Resume }) {
  const Template = templateRegistry[resolveTemplate(template)];
  return <Template data={data} />;
}
