import { fireEvent, render, screen } from "@testing-library/react";
import { authClient } from "../auth-client";
import AccountSettings from "./AccountSettings";

jest.mock("../auth-client", () => ({ authClient: { linkSocial: jest.fn() } }));

const account = {
  email: "test@example.com",
  verified: true,
  hasPassword: true,
  googleConnected: false,
  googleEnabled: true,
  linkFailed: false,
  setupAction: jest.fn(),
};

it("returns Google linking to Settings and provides a way to retry", async () => {
  render(<AccountSettings {...account} />);
  const connect = screen.getByRole("button", { name: "Connect Google" });
  fireEvent.click(connect);
  expect(authClient.linkSocial).toHaveBeenCalledWith({
    provider: "google",
    loginHint: account.email,
    callbackURL: "/settings",
    errorCallbackURL: "/settings?linkFailed=1",
  });
  expect(await screen.findByRole("alert")).toHaveTextContent("Google wasn’t connected");
  expect(connect).toBeEnabled();
});

it("keeps the account email visible when Google is disabled", () => {
  render(<AccountSettings {...account} googleEnabled={false} />);
  expect(screen.getByText(account.email)).toBeVisible();
  expect(screen.queryByText("Connect Google")).toBeNull();
});

it("withholds password setup for an unverified Google account", () => {
  render(<AccountSettings {...account} googleConnected verified={false} hasPassword={false} />);
  expect(screen.queryByText("Set password")).toBeNull();
});
