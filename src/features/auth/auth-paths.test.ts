import { authPath, cvDestination } from "@/features/auth/auth-paths";

it.each(["https://example.com", "//example.com", "/upload?next=//example.com", ["/upload", "/templates"], undefined])(
  "rejects unrecognized callback %p", value => {
    expect(cvDestination(value)).toBe("/dashboard");
    expect(authPath("/login", value)).toBe("/login");
  },
);

it("preserves the editor template through verification", () => {
  const next = "/resumes/new?template=modern";
  const link = new URL(authPath("/login?verified=1", next), "http://localhost");
  expect(link.searchParams.get("verified")).toBe("1");
  expect(link.searchParams.get("next")).toBe(next);
});

it("returns to settings after login without accepting arbitrary parameters", () => {
  expect(authPath("/login", "/settings")).toBe("/login?next=%2Fsettings");
  expect(authPath("/login", "/settings?linkFailed=1")).toBe("/login");
});

it("preserves only known layout and color pairs", () => {
  const choice = "/resumes/new?template=creative&accent=Plum";
  expect(new URL(authPath("/login", choice), "https://example.org").searchParams.get("next")).toBe(choice);
  for (const destination of [choice + "&accent=Blue", choice + "&redirect=/", choice + "#x",
    "/resumes/new?template=creative&accent=orange", "/resumes/new?template=unknown&accent=Blue"]) {
    expect(cvDestination(destination)).toBe("/dashboard");
  }
});
