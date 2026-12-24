import { tailor, tighten } from "./role";
import { resumeMockData } from "../sample";

test("only accepted lines change, including after a rejected edit", () => {
  const description = "Utilized SQL daily\nReviewed a total of 12 reports";
  const job = { ...resumeMockData.experience[0], description };
  const data = { ...resumeMockData, experience: [job] };
  const copy = tailor(data, {
    "0-0": { text: "Discard", accepted: false },
    "0-1": { text: tighten(description.split("\n")[1]), accepted: true },
  });
  expect(copy.experience[0].description).toBe("Utilized SQL daily\nReviewed 12 reports");
  expect(job.description).toBe(description);
  expect(tailor(data, {})).toEqual(data);
  expect(copy.projects).toEqual(data.projects);
});
