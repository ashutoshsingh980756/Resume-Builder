import { DatePickerProvider } from "@/components/providers/DatePickerProvider";
import Skills from "./edit/Skills";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { resumeMockData } from "../sample";
import { templateIds } from "../catalog";
import Experiences from "./edit/Experiences";
import ResumeViewer from "./ResumeViewer";

function Jobs() {
  const [jobs, setJobs] = useState(resumeMockData.experience.slice(0, 1));
  return <DatePickerProvider><Experiences aiEnabled={false} experience={jobs} onChange={setJobs} /></DatePickerProvider>;
}

it("edits an added job independently and keeps it when removing an earlier job", () => {
  render(<Jobs />);
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  const fields = screen.getAllByLabelText("Company");
  fireEvent.change(fields[1], { target: { value: "New studio" } });
  expect(fields[0]).toHaveValue(resumeMockData.experience[0].company);
  fireEvent.click(screen.getAllByRole("button", { name: "Remove" })[0]);
  expect(screen.getByLabelText("Company")).toHaveValue("New studio");
  expect(screen.getByRole("button", { name: "Write with AI" })).toBeDisabled();
});

it.each(templateIds)("renders experience and education in %s", template => {
  render(<ResumeViewer template={template} data={resumeMockData} />);
  expect(screen.getByText(resumeMockData.experience[0].description)).toBeVisible();
  expect(screen.getByText(resumeMockData.education[0].institution)).toBeVisible();
});

it("pastes skills without changing the neighboring skill", () => {
  const onChange = jest.fn();
  render(<Skills skills={["CSS", ""]} onChange={onChange} />);
  fireEvent.paste(screen.getByLabelText("Skill 2"), { clipboardData: { getData: () => "React, SQL\nTesting" } });
  expect(onChange).toHaveBeenCalledWith(["CSS", "React", "SQL", "Testing"]);
});

it.each(templateIds)("omits empty headings and preserves partial entries in %s", template => {
  render(<ResumeViewer template={template} data={{ ...resumeMockData, summary: " ", skills: [""],
    education: [], experience: [{ ...resumeMockData.experience[0], startDate: "2025-03" }] }} />);
  expect(screen.queryByText(/^(Summary|Profile|Education|Skills)$/)).toBeNull();
  expect(screen.getByText("Mar 2025 - Present")).toBeVisible();
});

it("moves the complete job and keeps the current role indicator", () => {
  render(<Jobs />);
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  fireEvent.click(screen.getAllByRole("button", { name: "Move down" })[0]);
  expect(screen.getAllByLabelText("Company")[1]).toHaveValue(resumeMockData.experience[0].company);
  expect(screen.getAllByRole("checkbox")[1]).toBeChecked();
});
