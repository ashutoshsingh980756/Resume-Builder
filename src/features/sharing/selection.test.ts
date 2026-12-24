import { resumeMockData } from "../resume/sample";
import { hasText, selectContent } from "./selection";

test("shares only chosen fields and excludes contact details, metadata and notes", () => {
  const data = { ...resumeMockData, phone: "555", notes: "private", history: ["private"] };
  const result = selectContent(data, ["projects"]);
  expect(result.projects).toEqual(data.projects);
  expect(result.email).toBe("");
  expect(result.phone).toBe("");
  expect(result.address).toBe("");
  expect(result.name).toBe("");
  expect(result.experience).toEqual([]);
  expect(result).not.toHaveProperty("history");
  expect(result).not.toHaveProperty("notes");
  expect(hasText(result)).toBe(true);
  expect(hasText(selectContent(data, []))).toBe(false);
});
