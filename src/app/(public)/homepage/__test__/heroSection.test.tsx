import { render, screen } from "@testing-library/react";
import HeroSection from "../heroSection";

describe("Hero section", () => {
  it("renders the hero section", () => {
    render(<HeroSection signedIn={false} />);
    expect(screen.getByText("Example résumé · Classic template")).toBeInTheDocument();
    expect(
      screen.getByText("Create a résumé for your next role."),
    ).toBeInTheDocument();
    const newCV = screen.getByRole("link", { name: "Create a résumé" });
    expect(newCV).toBeInTheDocument();
    expect(newCV).toHaveAttribute("href", "/login?next=%2Ftemplates");
    const improveCV = screen.getByRole("link", { name: "Import a résumé" });
    expect(improveCV).toHaveAttribute("href", "/login?next=%2Fupload");
  });

  it("takes signed-in users directly to their chosen CV action", () => {
    render(<HeroSection signedIn />);
    expect(screen.getByRole("link", { name: "Create a résumé" })).toHaveAttribute("href", "/templates");
    expect(screen.getByRole("link", { name: "Import a résumé" })).toHaveAttribute("href", "/upload");
  });
});
