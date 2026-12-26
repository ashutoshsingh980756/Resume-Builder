import { compare } from "./compare";
import { resumeMockData } from "../sample";

test("compares partial postings without providers and counts complete technical terms", () => {
  const data = { ...resumeMockData, skills: ["C++", "JavaScript", "Node.js"], summary: "" };
  const result = compare(data, "C++ node.js Java JAVA java");
  expect(result.matched.map(t => t.term)).toEqual(["C++", "node.js"]);
  expect(result.missing).toEqual([{ term: "Java", count: 3 }]);
  expect(result.tips[0].section).toBe("Summary");
  expect(data.skills).toHaveLength(3);
});

test("empty posting still provides editing guidance and never sends user content", () => {
  const data = { ...resumeMockData, skills: [], summary: "complex ".repeat(40) };
  expect(compare(data, "").tips.map(t => t.section)).toEqual(["Skills", "Summary"]);
});

test("duplicate titles and repeated passages point to the current entry after moves and deletion", () => {
  const first = { ...resumeMockData.experience[0], description: "Worked on the release." };
  const second = { ...first, description: "Planned testing. Worked on the release." };
  const data = { ...resumeMockData, experience: [first, second] };
  const repeated = () => compare(data, "").tips.find(t => t.message.includes("appears earlier"));
  expect(repeated()).toMatchObject({ index: 1, start: 17, passage: "Worked on the release" });
  data.experience.reverse();
  expect(repeated()).toMatchObject({ index: 1, start: 0 });
  data.experience.pop();
  expect(repeated()).toBeUndefined();
  expect(compare(data, "").tips[0]).toMatchObject({ index: 0, start: 17, message: expect.stringContaining("vague") });
  expect(second.description).toBe("Planned testing. Worked on the release.");
});

test("missing wording and skills without supporting examples are separate", () => {
  const data = { ...resumeMockData, skills: ["SQL", "C++"], projects: "Used SQL to audit invoices." };
  const result = compare(data, "SQL Python C++");
  expect(result.missing.map(item => item.term)).toEqual(["Python"]);
  expect(result.tips).toEqual([expect.objectContaining({ section: "Skills", index: 1, passage: "C++" })]);
});
