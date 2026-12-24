import { Contact, Summary, Skills } from "./templates/Sections";
import { History } from "./templates/History";
import { templateRegistry } from "../templates";
import { resolveTemplate } from "../catalog";
import type { Resume } from "../schema";

export default function ResumeViewer({ template, data }: { template?: string | null; data: Resume }) {
  const layout = templateRegistry[resolveTemplate(template)];
  const visible = {
    ...data,
    skills: data.skills.filter(skill => skill.trim()),
    experience: data.experience.filter(item => Object.values(item).some(value => value?.trim())),
    education: data.education.filter(item => Object.values(item).some(value => value?.trim())),
  };
  const props = { data: visible, layout };
  const sidebar = layout.skills === "sidebar";
  const Header = sidebar ? "aside" : "header";
  const sections = <>
    <Summary {...props} />
    <History data={visible} {...layout} />
    {!sidebar && <Skills {...props} />}
  </>;
  return <div className="font-document">
    <div className={layout.page}>
      <Header className={layout.header}>
        <Contact {...props} />
        {sidebar && <Skills {...props} />}
      </Header>
      {layout.body ? <div className={layout.body}>{sections}</div> : sections}
    </div>
  </div>;
}
