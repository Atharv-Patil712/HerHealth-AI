import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import "../lib/i18n";
import Home from "./Home";

const renderHome = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Home />
    </MemoryRouter>
  );

describe("Home page", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the contained hero deck with one active card, synced pill, and controls", () => {
    const { container } = renderHome();

    expect(screen.getByText(/YOUR HEALTH, UNDERSTOOD/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Your Health\. Your Rhythm\. Your Future\./i
    );
    expect(
      screen.getByText(
        /Understand your body, track your wellness, and make informed health decisions with HerHealth AI\./i
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Your wellness journey, supported by intelligent health insights\./i)
    ).toBeInTheDocument();

    const heroRoot = container.querySelector(".hrh-root");
    expect(heroRoot).toHaveAttribute("data-ready", "true");
    expect(heroRoot).toHaveAttribute("data-animating", "true");

    // Must not bleed outside hero via full-page sticky backdrop
    expect(container.querySelector(".hrh-sticky-backdrop")).toBeNull();
    expect(container.querySelector(".hrh-stage-box")).not.toBeNull();
    expect(container.querySelector(".hrh-scene")).not.toBeNull();

    // Exactly one active card, with adjacent depth cards
    expect(container.querySelectorAll(".hrh-deck-card[data-role='active']")).toHaveLength(1);
    expect(container.querySelectorAll(".hrh-deck-card[data-role='prev']")).toHaveLength(1);
    expect(container.querySelectorAll(".hrh-deck-card[data-role='next']")).toHaveLength(1);

    // Synced caption pill starts on Cycle Tracking and updates on next button click
    const pill = container.querySelector(".hrh-caption-pill");
    expect(pill).toHaveTextContent("Cycle Tracking");

    fireEvent.click(screen.getByRole("button", { name: /Next feature card/i }));
    expect(pill).toHaveTextContent("Anemia Screening");

    fireEvent.click(screen.getByRole("button", { name: /Previous feature card/i }));
    expect(pill).toHaveTextContent("Cycle Tracking");
  });

  it("links primary and secondary CTAs to valid existing routes", () => {
    renderHome();

    expect(screen.getByRole("link", { name: /Explore Your Health/i })).toHaveAttribute(
      "href",
      "/dashboard"
    );
    expect(screen.getByRole("link", { name: /Start Tracking/i })).toHaveAttribute(
      "href",
      "/cycle-tracking"
    );
  });

  it("preserves homepage feature sections and medical-safety disclaimer", () => {
    renderHome();

    expect(screen.getByText(/Image-assisted anemia screening/i)).toBeInTheDocument();
    expect(screen.getByText(/Menstrual health tracking/i)).toBeInTheDocument();
    expect(screen.getByText(/Women's health education/i)).toBeInTheDocument();
    expect(screen.getByText(/A blood test is the only way to confirm anemia/i)).toBeInTheDocument();
  });

  it("disables hero card rotation when prefers-reduced-motion is enabled", () => {
    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.stubGlobal("matchMedia", matchMediaMock);

    const { container } = renderHome();
    const heroRoot = container.querySelector(".hrh-root");
    expect(heroRoot).toHaveAttribute("data-ready", "true");
    expect(heroRoot).toHaveAttribute("data-animating", "false");
    expect(container.querySelectorAll(".hrh-deck-card[data-role='active']")).toHaveLength(1);
    expect(container.querySelectorAll(".hrh-deck-card[data-role='prev']")).toHaveLength(0);

    vi.unstubAllGlobals();
  });
});
