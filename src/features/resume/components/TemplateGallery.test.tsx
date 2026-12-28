import { fireEvent, render, screen } from "@testing-library/react";
import TemplateGallery from "./TemplateGallery";

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
afterEach(() => { jest.restoreAllMocks(); localStorage.clear(); });

it("filters layouts and keeps guest and account favorites separate", () => {
  const { rerender } = render(<TemplateGallery />);
  expect(screen.getAllByRole("article")).toHaveLength(8);
  click("Simple");
  expect(screen.getAllByRole("article")).toHaveLength(3);
  click("Favorite Classic");
  click("Favorites");
  expect(screen.getAllByRole("article")).toHaveLength(1);
  rerender(<TemplateGallery key="one" owner="one" />);
  click("Favorites");
  expect(screen.getByText("No favorites yet")).toBeInTheDocument();
  click("Browse all templates");
  click("Favorite Modern");
  rerender(<TemplateGallery key="two" owner="two" />);
  expect(screen.getByRole("button", { name: "Favorite Modern" })).toHaveAttribute("aria-pressed", "false");
  rerender(<TemplateGallery key="one" owner="one" />);
  expect(screen.getByRole("button", { name: "Favorite Modern" })).toHaveAttribute("aria-pressed", "true");
});

it("keeps the gallery usable without browser storage", () => {
  jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("blocked"); });
  render(<TemplateGallery />);
  click("Favorite Classic");
  click("Favorites");
  expect(screen.getByRole("status")).toHaveTextContent("Storage unavailable");
  expect(screen.getByRole("link", { name: "Use Classic" })).toHaveAttribute("href", "/login?next=%2Fresumes%2Fnew%3Ftemplate%3Dclassic");
});
