import type { Resume } from "./schema";

// Fictional applicant shared by public examples and template previews.
export const resumeMockData: Resume = {
  name: "Mira Kapoor",
  email: "mira@example.com",
  phone: "",
  address: "Pune, India",
  summary: "Product designer focused on making everyday banking easier for first-time customers.",
  experience: [
    {
      jobTitle: "Product designer",
      company: "Cedar Lane Studio",
      role: "",
      startDate: "2022-08",
      endDate: "Present",
      description: "Tested a new account setup with 18 customers. Cut the flow from nine screens to five.",
    },
    {
      jobTitle: "UX researcher",
      company: "Fieldwork Lab",
      role: "",
      startDate: "2019-06",
      endDate: "2022-07",
      description: "Interviewed shop owners and built a research library for three design teams.",
    },
  ],
  education: [
    {
      school: "West Park College",
      degree: "BDes",
      institution: "School of Design",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  projects: "Open Ledger — a searchable library of accessible banking patterns.",
  skills: ["Figma", "Prototyping", "Usability testing", "Accessibility"],
};
