import { resolveTemplate } from "./catalog";
import { draftSchema } from "./schema";
import { resumeMockData } from "./sample";

it.each([null, undefined, ["modern"], "unknown", "__proto__", "constructor"])(
  "falls back to classic for %p", value => expect(resolveTemplate(value)).toBe("classic"),
);

it("validates nested fields and rejects client-supplied ownership", () => {
  const draft = { title: "CV", templateId: "modern", content: resumeMockData };
  expect(draftSchema.parse(draft)).toEqual(draft);
  for (const change of [
    { userId: "other" }, { title: " " }, { templateId: "invalid" },
    { content: { ...draft.content, skills: Array(61).fill("skill") } },
    { content: { ...draft.content, experience: [{ jobTitle: 1 }] } },
  ]) expect(draftSchema.safeParse({ ...draft, ...change }).success).toBe(false);
});
