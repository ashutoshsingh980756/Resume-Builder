import { parseResume } from "./parseResume";
import { draftSchema } from "./schema";

it("maps common headings and keeps work and education descriptions editable", () => {
  const draft = parseResume([
    "Casey Example", "casey@example.com", "+91 1234567890", "Profile: Designer",
    "Technical skills: Figma; Sketch", "Professional Experience", "Designer at Example",
    "Education", "Sample University",
  ].join("\r\n"));
  expect(draftSchema.parse(draft).content).toMatchObject({
    name: "Casey Example", email: "casey@example.com", phone: "+91 1234567890",
    summary: "Designer", skills: ["Figma", "Sketch"],
    experience: [{ description: "Designer at Example" }],
    education: [{ description: "Sample University" }],
  });
});

it("does not assume missing contacts", () => {
  const { content } = parseResume("Summary\nDeveloper");
  expect(content).toMatchObject({ email: "", name: "", phone: "", summary: "Developer" });
});

it("rejects empty, excessive or unusable text before review", () => {
  for (const text of ["", "   ", "123", "x".repeat(60001), "Skills: " + "a,".repeat(61)]) {
    expect(() => parseResume(text)).toThrow();
  }
});
