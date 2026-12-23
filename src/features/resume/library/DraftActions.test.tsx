import { fireEvent, render, screen } from "@testing-library/react";
import DraftActions from "./DraftActions";

jest.mock("next/dynamic", () => () => () => null);

const originalFetch = global.fetch;
const draft = { owner: "one", id: "a", version: 2, title: "My draft" };
const fetchMock = jest.fn();

beforeEach(() => {
  global.fetch = fetchMock;
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  render(<DraftActions {...draft} refresh={jest.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Actions for My draft" }));
  fireEvent.click(screen.getByText("Rename"));
  fireEvent.change(screen.getByLabelText("New title"), { target: { value: "New name" } });
});

afterEach(() => {
  global.fetch = originalFetch;
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  fetchMock.mockReset();
});

it("keeps the pending title and reports a failed request", async () => {
  fetchMock.mockRejectedValueOnce(new Error("offline"));
  fireEvent.click(screen.getByText("Save title"));
  expect(await screen.findByRole("alert")).toHaveTextContent("couldn’t confirm");
  expect(screen.getByLabelText("New title")).toHaveValue("New name");
  expect(screen.getByText("Save title")).toBeEnabled();
});

it("stops on a stale draft before writing", async () => {
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({ version: 3 }) });
  fireEvent.click(screen.getByText("Save title"));
  expect(await screen.findByRole("alert")).toHaveTextContent("has changed");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
