import { submitPassword } from "./submit-password";
import { authClient } from "./auth-client";

jest.mock("./auth-client", () => ({ authClient: {
  signUp: { email: jest.fn() }, resetPassword: jest.fn(), requestPasswordReset: jest.fn(),
} }));

const fields = { email: "example@example.com", name: "Example", password: "example-only", confirm: "example-only", rememberMe: false };
const destination = "/resumes/new?template=modern";

it("shows the same registration guidance for duplicate and new email addresses", async () => {
  const signup = authClient.signUp.email as jest.Mock;
  signup.mockResolvedValueOnce({ error: { code: "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" } }).mockResolvedValueOnce({ data: {} });
  const request = { fields, mode: "register", destination } as const;
  expect(await submitPassword(request)).toEqual(await submitPassword(request));
});

it("carries the selected template through reset and back to login", async () => {
  (authClient.requestPasswordReset as jest.Mock).mockResolvedValueOnce({});
  await submitPassword({ mode: "forgot", fields, destination });
  expect(authClient.requestPasswordReset).toHaveBeenCalledWith({
    email: fields.email, redirectTo: "/reset-password?next=" + encodeURIComponent(destination),
  });
  (authClient.resetPassword as unknown as jest.Mock).mockResolvedValueOnce({});
  expect(await submitPassword({ mode: "reset", token: "test", fields, destination })).toEqual({
    redirect: "/login?reset=1&next=" + encodeURIComponent(destination),
  });
});
