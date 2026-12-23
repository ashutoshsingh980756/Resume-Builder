import { changedSections } from "./revisionSummary";
import { resumeMockData } from "./sample";

it("summarizes changes without copying private content", () => {
  const before = { title: "Example", templateId: "classic", content: resumeMockData } as const;
  const after = { ...before, title: "New", content: { ...resumeMockData, email: "test@example.com", skills: [] } };
  expect(changedSections(before, after)).toBe("Changes in the next save include title, personal details, skills.");
  expect(changedSections(before, before)).toBe("No changes in the next save.");
});
