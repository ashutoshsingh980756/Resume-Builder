import { resumeMockData } from "../sample";
import { checkPages } from "./checks";

const content = { ...resumeMockData, name: "Renée 李", address: "https://sample.com/" + "segment/".repeat(18) };
const draft = { title: "Test", templateId: "modern" as const, content };
const contact = ["Rene\u0301e 李", content.email, content.address.replace("com/", "com/\n")].join("\n");

test("wrapped links, mixed scripts and accents survive extraction, sidebar order is explained", () => {
  expect(checkPages(draft, [{ text: contact + "\nSkills\nSummary" }])).toEqual([
    expect.objectContaining({ section: "Skills", message: expect.stringContaining("before Summary") }),
  ]);
  expect(checkPages(draft, [{ text: contact.replace(content.email, "") }])).toEqual([
    expect.objectContaining({ section: "Personal", message: expect.stringContaining("email") }),
  ]);
});

test("image-only, blank, sparse and intentional additional sheets are distinct", () => {
  expect(checkPages(draft, [{ text: "" }])[0].message).toMatch(/Image-only/);
  const first = { text: contact };
  expect(checkPages(draft, [first, { text: "", blank: true }])[0].message).toMatch(/blank/);
  expect(checkPages(draft, [first, { text: "References" }])[0].message).toMatch(/little text/);
  expect(checkPages(draft, [first, { text: "Example project ".repeat(20) }])).toEqual([]);
});
