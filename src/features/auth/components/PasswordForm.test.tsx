import { fireEvent, render, screen } from "@testing-library/react";
import PasswordForm from "./PasswordForm";

jest.mock("@/features/auth/auth-client", () => ({ authClient: {} }));

it.each(["register", "reset"] as const)("applies the new limits and toggles each %s field independently", (mode) => {
  render(<PasswordForm mode={mode} enabled token="test" />);
  const password = screen.getByLabelText("Password");
  const confirm = screen.getByLabelText("Confirm password");
  for (const field of [password, confirm]) {
    expect(field).toHaveAttribute("minlength", "5");
    expect(field).toHaveAttribute("maxlength", "124");
    expect(field).toHaveAttribute("type", "password");
  }
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(confirm).toHaveAttribute("type", "password");
  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  fireEvent.click(screen.getByRole("button", { name: "Show password confirmation" }));
  expect(password).toHaveAttribute("type", "password");
  expect(confirm).toHaveAttribute("type", "text");
});

it("preserves the login password when visibility changes", () => {
  render(<PasswordForm mode="login" enabled />);
  const password = screen.getByLabelText("Password");
  fireEvent.change(password, { target: { value: "hello" } });
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(password).toHaveValue("hello");
});

it.each(["register", "reset"] as const)("rechecks both password fields while editing %s", (mode) => {
  render(<PasswordForm mode={mode} enabled token="test" />);
  const password = screen.getByLabelText("Password");
  const confirm = screen.getByLabelText("Confirm password");
  const submit = screen.getByRole("button", { name: /Create account|Update password/ });
  if (mode === "register") {
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Sam" } });
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "sam@example.com" } });
  }
  fireEvent.change(password, { target: { value: "hello" } });
  fireEvent.change(confirm, { target: { value: "world" } });
  expect(screen.getByText("Passwords do not match.")).toBeVisible();
  expect(confirm).toHaveAttribute("aria-invalid", "true");
  expect(submit).toBeDisabled();
  fireEvent.change(password, { target: { value: "world" } });
  expect(screen.getByText("Passwords match.")).toBeVisible();
  expect(submit).toBeEnabled();
  fireEvent.change(confirm, { target: { value: "" } });
  expect(screen.queryByText("Passwords match.")).toBeNull();
  expect(confirm).toBeInvalid();
});

it("explains unavailable registration even when all fields are valid", () => {
  render(<PasswordForm mode="register" enabled={false} setupHint="Configure email delivery." />);
  expect(screen.getByRole("status")).toHaveTextContent("Configure email delivery.");
  for (const [label, value] of [
    ["Full name", "Sam"], ["Email address", "sam@example.com"],
    ["Password", "hello"], ["Confirm password", "hello"],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  expect(screen.getByText("Passwords match.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
});

it.each(["register", "login"] as const)("keeps %s disabled until all required inputs are valid", mode => {
  render(<PasswordForm mode={mode} enabled />);
  const submit = screen.getByRole("button", { name: /Create account|Sign in/ });
  expect(submit.closest("form")).toHaveAttribute("novalidate");
  expect(submit).toBeDisabled();
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  if (mode === "register") {
    fill("Full name", "   ");
    expect(screen.getByText("Enter your full name.")).toBeVisible();
    fill("Confirm password", "hello");
  }
  fill("Email address", "bad");
  fill("Password", "abc");
  expect(screen.getByText(/Enter a valid email/)).toBeVisible();
  expect(screen.getByText("Use at least 5 characters.")).toBeVisible();
  fill("Email address", "sam@example.com");
  expect(submit).toBeDisabled();
  fill("Password", "hello");
  if (mode === "register") {
    expect(submit).toBeDisabled();
    fill("Full name", "Sam");
  }
  expect(submit).toBeEnabled();
  fill("Email address", "");
  expect(screen.getByText("Enter your email address.")).toBeVisible();
  expect(submit).toBeDisabled();
});
