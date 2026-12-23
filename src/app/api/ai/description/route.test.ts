/** @jest-environment node */
import { POST } from "./route";
import { currentUser } from "@/server/auth/session";
import { reserveGeneration } from "@/server/ai/quota";
import { generateDescription } from "@/server/ai/description";

jest.mock("@/server/auth/session", () => ({ currentUser: jest.fn() }));
jest.mock("@/server/ai/quota", () => ({ reserveGeneration: jest.fn() }));
jest.mock("@/server/ai/description", () => ({ generateDescription: jest.fn() }));

const valid = JSON.stringify({ type: "summary", skills: ["writing"] });
const request = (body: string, headers = {}) => POST(new Request("http://localhost/api/ai/description", {
  method: "POST", body, headers: { "Content-Type": "application/json", ...headers },
}));

beforeEach(() => {
  jest.resetAllMocks();
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-only";
  (currentUser as jest.Mock).mockResolvedValue({ id: "owner" });
  jest.mocked(reserveGeneration).mockResolvedValue(true);
});

it.each([
  ["{", 400], ['{"type":"other"}', 400],
  [JSON.stringify({ type: "experience", role: 3 }), 400],
  [JSON.stringify({ type: "summary", existingText: "a".repeat(4001) }), 400],
  ["界".repeat(6000), 413],
] as const)("rejects invalid body %#", async (body, status) => {
  expect((await request(body)).status).toBe(status);
  expect(reserveGeneration).not.toHaveBeenCalled();
  expect(generateDescription).not.toHaveBeenCalled();
});

it("blocks anonymous, cross-origin, unsupported and over-quota calls", async () => {
  jest.mocked(currentUser).mockResolvedValueOnce(null);
  expect((await request(valid)).status).toBe(401);
  expect((await request(valid, { Origin: "https://example.invalid" })).status).toBe(403);
  expect((await request(valid, { "Content-Type": "text/plain" })).status).toBe(415);
  jest.mocked(reserveGeneration).mockResolvedValue(false);
  expect((await request(valid)).status).toBe(429);
  expect(generateDescription).not.toHaveBeenCalled();
});

it("returns generated text and keeps provider errors private", async () => {
  jest.mocked(generateDescription).mockResolvedValueOnce("Result").mockRejectedValueOnce(new Error("sensitive"));
  const response = await request(valid);
  expect(await response.text()).toBe("Result");
  expect(reserveGeneration).toHaveBeenCalledWith("owner");
  const failure = await request(valid);
  expect(failure.status).toBe(502);
  expect(await failure.text()).not.toContain("sensitive");
});

it("rejects missing credentials before charging quota", async () => {
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = "  ";
  delete process.env.GEMINI_API_KEY;
  expect((await request(valid)).status).toBe(503);
  expect(reserveGeneration).not.toHaveBeenCalled();
  expect(generateDescription).not.toHaveBeenCalled();
});

it("supports GEMINI_API_KEY when the SDK variable is missing", async () => {
  delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  process.env.GEMINI_API_KEY = "alternate-test-key";
  jest.mocked(generateDescription).mockResolvedValue("Updated");
  const response = await request(valid);
  expect(await response.text()).toBe("Updated");
  expect(generateDescription).toHaveBeenCalledWith(JSON.parse(valid), expect.anything(), "alternate-test-key");
});

it("identifies a rejected provider key without exposing its response", async () => {
  const failure = Object.assign(new Error("private"), {
    responseBody: JSON.stringify({ reason: "API_KEY_INVALID", request: "private" }),
  });
  jest.mocked(generateDescription).mockRejectedValue(failure);
  const response = await request(valid);
  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ code: "AI_KEY_REJECTED", message: "AI configuration error." });
});

it.each([429, 503])("distinguishes provider status %i from a missing key", async statusCode => {
  const busy = Object.assign(new Error("private provider response"), { statusCode });
  jest.mocked(generateDescription).mockRejectedValue(busy);
  const response = await request(valid);
  expect(response.status).toBe(503);
  expect((await response.json()).code).toBe("AI_BUSY");
});

it("reports a provider timeout separately", async () => {
  jest.mocked(generateDescription).mockRejectedValue(new DOMException("Timed out", "TimeoutError"));
  expect((await request(valid)).status).toBe(504);
});
