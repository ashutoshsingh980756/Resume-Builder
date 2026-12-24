import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AIAssistButton, { unavailableMessage } from "./AIAssistButton";

const originalFetch = global.fetch;
const onResult = jest.fn();
const context = { type: "summary" } as const;

beforeEach(() => {
  onResult.mockClear();
  global.fetch = jest.fn();
});
afterEach(() => { global.fetch = originalFetch; });

it("does not send a request when writing assistance is disabled", () => {
  render(<AIAssistButton enabled={false} context={context} onResult={onResult} />);
  const button = screen.getByRole("button", { name: "Write with AI" });
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(fetch).not.toHaveBeenCalled();
});

it("explains a 503 without replacing the text", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503, json: async () => ({ message: "AI is unavailable." }) });
  render(<AIAssistButton enabled context={context} onResult={onResult} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(unavailableMessage)).toBeVisible();
  expect(onResult).not.toHaveBeenCalled();
});

it("applies the returned text when configured", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => "Suggestion" });
  render(<AIAssistButton enabled context={context} onResult={onResult} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText("Suggestion")).toBeVisible();
  expect(onResult).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText("Use suggestion"));
  await waitFor(() => expect(onResult).toHaveBeenCalledWith("Suggestion"));
});

it("distinguishes rejected credentials from transient generation errors", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false, status: 502, json: async () => ({ code: "AI_KEY_REJECTED" }),
  });
  render(<AIAssistButton enabled context={context} onResult={onResult} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(/site administrator/)).toBeVisible();
  expect(onResult).not.toHaveBeenCalled();
});

it("explains temporary provider overload without requesting a new key", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false, status: 503, json: async () => ({ code: "AI_BUSY" }),
  });
  render(<AIAssistButton enabled context={context} onResult={onResult} />);
  fireEvent.click(screen.getByRole("button"));
  expect(await screen.findByText(/AI is busy/)).toBeVisible();
  expect(onResult).not.toHaveBeenCalled();
});

it("discards a delayed result when a different job replaces the entry", async () => {
  let resolve!: (value: string) => void;
  const response = new Promise<string>(done => { resolve = done; });
  global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => response });
  const job = { type: "experience", existingText: "Draft" } as const;
  const { rerender } = render(<AIAssistButton enabled context={job} entry={{}} onResult={onResult} />);
  fireEvent.click(screen.getByText("Improve with AI"));
  rerender(<AIAssistButton enabled context={job} entry={{}} onResult={onResult} />);
  resolve("Stale suggestion");
  await response;
  expect(screen.queryByText("Use suggestion")).toBeNull();
  expect(onResult).not.toHaveBeenCalled();
});

it("allows dismissal without changing the draft", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, text: async () => "A proposal" });
  render(<AIAssistButton enabled context={context} onResult={onResult} />);
  fireEvent.click(screen.getByText("Write with AI"));
  fireEvent.click(await screen.findByText("Dismiss"));
  expect(screen.queryByText("A proposal")).toBeNull();
  expect(onResult).not.toHaveBeenCalled();
});
