import { render, screen } from "@testing-library/react";
import HeroSection from "../heroSection";

describe("Hero section", () => {
  it("renders the hero section", () => {
    render(<HeroSection signedIn={false} />);
    expect(screen.getByText("Fast. Easy. Effective.")).toBeInTheDocument();
    expect(
      screen.getByText("ResumeMind. The Best CV Maker Online."),
    ).toBeInTheDocument();
    const newCV = screen.getByRole("link", { name: "Create new CV" });
    expect(newCV).toBeInTheDocument();
    expect(newCV).toHaveAttribute("href", "/login?next=%2Ftemplates");
    const improveCV = screen.getByRole("link", { name: "Improve my CV" });
    expect(improveCV).toHaveAttribute("href", "/login?next=%2Fupload");
  });

  it("takes signed-in users directly to their chosen CV action", () => {
    render(<HeroSection signedIn />);
    expect(screen.getByRole("link", { name: "Create new CV" })).toHaveAttribute("href", "/templates");
    expect(screen.getByRole("link", { name: "Improve my CV" })).toHaveAttribute("href", "/upload");
  });
});
