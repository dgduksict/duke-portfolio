import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { YarnRun } from "@/components/game/yarn-run";
import { SiteFooter } from "@/components/layout/site-footer";
import { resetPortfolioStore } from "@/store/portfolio-store";
import { resetYarnStore, useYarnStore, YARN_IDS } from "@/store/yarn-store";

beforeEach(() => {
  resetPortfolioStore();
  resetYarnStore();
});

describe("YarnRun", () => {
  it("waits for a press, by pointer or by key", () => {
    const { unmount } = render(<YarnRun />);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Start Yarn Run" }), { button: 0 });
    expect(screen.getByRole("button", { name: "Jump" })).toBeInTheDocument();
    unmount();
    render(<YarnRun />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Start Yarn Run" }), { key: " " });
    expect(screen.getByRole("button", { name: "Jump" })).toBeInTheDocument();
  });

  it("leaves every other key to the page", () => {
    render(<YarnRun />);
    const button = screen.getByRole("button", { name: "Start Yarn Run" });
    expect(fireEvent.keyDown(button, { key: "Tab" })).toBe(true);
    expect(fireEvent.keyDown(button, { key: " " })).toBe(false);
  });
});

describe("the way to the game", () => {
  it("opens in the footer once all the yarn is found", () => {
    render(<SiteFooter />);
    expect(screen.queryByRole("link", { name: "Play Yarn Run" })).not.toBeInTheDocument();
  });

  it("links to it with every ball found", () => {
    useYarnStore.setState({ found: YARN_IDS });
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "Play Yarn Run" })).toHaveAttribute("href", "/play");
  });
});
