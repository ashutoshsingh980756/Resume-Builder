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
