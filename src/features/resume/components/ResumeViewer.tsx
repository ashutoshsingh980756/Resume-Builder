import { Contact, Summary, Skills } from "./templates/Sections";
import { History } from "./templates/History";
import { standardOrder, templateRegistry } from "../templates";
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
  const sections = (layout.order ?? standardOrder).map(kind => {
    if (kind === "summary") return <Summary key={kind} {...props} />;
    if (kind === "skills") return sidebar ? null : <Skills key={kind} {...props} />;
    return <History key={kind} kind={kind} data={visible} {...layout} />;
  });
  return <div className="font-document resume-sheet" data-font={data.design?.font} data-size={data.design?.size}
    data-accent={data.design?.accent} data-spacing={data.design?.spacing}>
    <div className={layout.page}>
      <Header className={layout.header}>
        <Contact {...props} />
        {sidebar && <Skills {...props} />}
      </Header>
      {layout.body ? <div className={layout.body}>{sections}</div> : sections}
    </div>
  </div>;
}
