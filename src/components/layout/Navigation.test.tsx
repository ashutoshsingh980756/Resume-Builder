import { fireEvent, render, screen } from "@testing-library/react";
import Navigation from "./Navigation";

jest.mock("next/navigation", () => ({ usePathname: () => "/about" }));

it("identifies the current page and closes when focus or a pointer moves outside", () => {
  render(
    <>
      <Navigation><a href="/login">Sign in</a></Navigation>
      <button>Outside</button>
    </>
  );
  const toggle = screen.getByRole("button", { name: "Open navigation" });
  const outside = screen.getByRole("button", { name: "Outside" });
  fireEvent.click(toggle);
  expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  fireEvent.focusIn(outside);
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  fireEvent.pointerDown(outside);
  expect(toggle).toHaveAttribute("aria-expanded", "false");
});
