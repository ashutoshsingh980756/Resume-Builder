import type { CSSProperties } from "react";
import { accentColor } from "../accents";
import { Contact, Summary, Skills } from "./templates/Sections";
import { History } from "./templates/History";
import { sectionOrder, titles } from "../sections";
import { templateRegistry } from "../templates";
import { resolveTemplate } from "../catalog";
import type { Resume } from "../schema";

export default function ResumeViewer({ template, data }: { template?: string | null; data: Resume }) {
  const templateId = resolveTemplate(template);
  const layout = templateRegistry[templateId];
  const color = accentColor(data.design?.accent);
  const visible = {
    ...data,
    skills: data.skills.filter(skill => skill.trim()),
    experience: data.experience.filter(item => Object.values(item).some(value => value?.trim())),
    education: data.education.filter(item => Object.values(item).some(value => value?.trim())),
  };
  const props = { data: visible, layout };
  const sidebar = layout.skills === "sidebar";
  const Header = sidebar ? "aside" : "header";
  const sidebarSkills = sidebar && !data.order;
  const sections = sectionOrder(data.order ?? layout.order).map(kind => {
    if (kind === "summary") return <Summary key={kind} {...props} />;
    if (kind === "skills") return sidebarSkills ? null : <Skills key={kind} data={visible}
      layout={sidebar ? { ...layout, skills: undefined } : layout} />;
    if (kind !== "education" && kind !== "experience") {
      const text = data[kind]?.trim();
      return text ? <section key={kind} className={layout.section ?? "mb-4"}>
        <h2 className={layout.heading}>{titles[kind]}</h2>
        <p className="whitespace-pre-line">{text}</p>
      </section> : null;
    }
    return <History key={kind} kind={kind} data={visible} {...layout} />;
  });
  return <div className="font-document resume-sheet" data-font={data.design?.font} data-size={data.design?.size}
    style={color ? { "--resume-accent": color } as CSSProperties : undefined}
    data-template={templateId} data-accent={data.design?.accent} data-spacing={data.design?.spacing}>
    <div className={layout.page}>
      <Header className={layout.header}>
        <Contact {...props} />
        {sidebarSkills && <Skills {...props} />}
      </Header>
      {layout.body ? <div className={layout.body}>{sections}</div> : sections}
    </div>
  </div>;
}
