import { fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "../heroSection";

describe("Hero section", () => {
  it("renders the hero section", () => {
    render(<HeroSection signedIn={false} />);
    expect(screen.getByText("Modern template with Teal headings")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Build a résumé for your next job." }),
    ).toBeInTheDocument();
    const newCV = screen.getByRole("link", { name: "Create a résumé" });
    expect(newCV).toBeInTheDocument();
    expect(newCV).toHaveAttribute("href", "/templates");
    const improveCV = screen.getByRole("link", { name: "Import a résumé" });
    expect(improveCV).toHaveAttribute("href", "/login?next=%2Fupload");
  });

  it("takes signed-in users directly to their chosen CV action", () => {
    render(<HeroSection signedIn />);
    expect(screen.getByRole("link", { name: "Create a résumé" })).toHaveAttribute("href", "/templates");
    expect(screen.getByRole("link", { name: "Import a résumé" })).toHaveAttribute("href", "/upload");
  });
});

it("carries a guest’s selection into login without including sample content", () => {
  render(<HeroSection signedIn={false} />);
  fireEvent.click(screen.getByRole("button", { name: "Creative" }));
  fireEvent.click(screen.getByRole("button", { name: "Plum" }));
  const link = screen.getByRole("link", { name: "Use this design" });
  expect(link).toHaveAttribute("href", "/login?next=%2Fresumes%2Fnew%3Ftemplate%3Dcreative%26accent%3DPlum");
  expect(screen.getByRole("status")).toHaveTextContent("Creative template with Plum headings");
});
