import { sectionOrder } from "../sections";
import { contentSchema } from "../schema";
import { render } from "@testing-library/react";
import ResumeViewer from "./ResumeViewer";
import { templateIds } from "../catalog";
import { resumeMockData } from "../sample";

test.each(templateIds)("renders existing drafts in %s without changing content", template => {
  const data = { ...resumeMockData, projects: "", skills: ["Research", " "] };
  const before = JSON.stringify(data);
  const view = render(<ResumeViewer data={data} template={template} />);
  expect(view.getByRole("heading", { level: 1 })).toHaveTextContent(data.name);
  for (const text of ["Education", "Experience", "Skills", data.summary, "Research"]) {
    expect(view.getAllByText(text)).toHaveLength(1);
  }
  expect(JSON.stringify(data)).toBe(before);
  view.rerender(<ResumeViewer data={{ ...data, summary: "", skills: [], education: [], experience: [] }} template={template} />);
  expect(view.queryAllByRole("heading", { level: 2 })).toHaveLength(0);
});

test.each(templateIds)("respects custom order on %s", template => {
  const data = { ...resumeMockData, order: sectionOrder(["languages", "projects", "skills"]), languages: "Hindi" };
  const view = render(<ResumeViewer data={data} template={template} />);
  expect(view.getAllByRole("heading", { level: 2 }).slice(0, 3).map(el => el.textContent))
    .toEqual(["Languages", "Projects", "Skills"]);
  expect(contentSchema.safeParse({ ...data, order: data.order.map(() => "skills") }).success).toBe(false);
});
