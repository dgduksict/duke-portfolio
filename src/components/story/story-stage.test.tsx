import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { careerScene } from "@/components/story/career-scene";
import { gogoScene } from "@/components/story/gogo-scene";
import { monitorScene } from "@/components/story/monitor-scene";
import { newsletterScene } from "@/components/story/newsletter-scene";
import { ProjectStory } from "@/components/story/project-story";
import { ticketsScene } from "@/components/story/tickets-scene";
import { experience } from "@/data/experience";
import { projects } from "@/data/projects";
import { careerBeats, projectBeats } from "@/data/stories";
import { cleanYarn, resetYarnStore, useYarnStore, YARN_IDS } from "@/store/yarn-store";

const SCENES = { careerScene, gogoScene, monitorScene, newsletterScene, ticketsScene };

beforeEach(() => resetYarnStore());
afterEach(() => vi.unstubAllGlobals());

/** Puts the track where its story is `progress` of the way through (the stage has no height in jsdom). */
function scrollTo(container: HTMLElement, progress: number) {
  const track = container.querySelector<HTMLElement>("[data-story]")!;
  track.getBoundingClientRect = () => ({ top: -1000 * progress, height: 1000 }) as DOMRect;
  act(() => {
    window.dispatchEvent(new Event("scroll"));
    vi.runAllTimers();
  });
}

describe("the scenes", () => {
  for (const [name, scene] of Object.entries(SCENES)) {
    it(`${name} draws whole, sound cells at every moment`, () => {
      const Draw = scene.draw;
      for (let i = 0; i <= 24; i += 1) {
        const p = i / 24;
        const markup = renderToString(<svg><Draw progress={p} back={false} t={(value) => value.en} /></svg>);
        expect(markup, `${name} at ${p}`).not.toMatch(/NaN|undefined|Infinity/);
        expect(markup, `${name} at ${p}`).not.toMatch(/ (?:x|y|width|height)="-?\d+\.\d/);
        expect(markup).not.toMatch(/ (?:width|height)="-/);
        const focus = scene.focus(p);
        expect(focus).toBeGreaterThanOrEqual(0);
        expect(focus).toBeLessThanOrEqual(scene.cols);
      }
    }, 30_000);
  }
});

describe("the beats", () => {
  it("gives every project stage and every role a line", () => {
    for (const project of projects) {
      expect(projectBeats(project.id).map((beat) => beat.id)).toEqual(project.stages.map((stage) => stage.id));
    }
    expect(careerBeats.map((beat) => beat.id)).toEqual(experience.map((entry) => entry.id).reverse());
  });
});

describe("StoryStage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout", "clearTimeout"] });
  });
  afterEach(() => vi.useRealTimers());

  it("moves its caption and the cat with the scroll, and turns him round on the way back", () => {
    const { container } = render(<ProjectStory projectId="gogo" />);
    const title = () => container.querySelector(".story-title")?.textContent;
    scrollTo(container, 0.2);
    expect(title()).toBe("NestJS API");
    scrollTo(container, 1);
    expect(title()).toBe("Readers");
    scrollTo(container, 0.68);
    expect(container.querySelector("[data-cat]")).toHaveAttribute("data-cat", "run");
    expect(container.querySelector("[data-cat]")?.getAttribute("transform")).toContain("scale(-1 1)");
  });

  it("holds one still picture under reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const { container } = render(<ProjectStory projectId="gogo" />);
    const before = container.innerHTML;
    scrollTo(container, 0.2);
    expect(container.innerHTML).toBe(before);
  });

  it("stops listening when it leaves", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    render(<ProjectStory projectId="gogo" />).unmount();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(["scroll", "resize"]));
  });

  it("draws nothing for a project without a scene", () => {
    const { container } = render(<ProjectStory projectId="unknown" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("finds a ball of yarn once", () => {
    render(<ProjectStory projectId="gogo" />);
    fireEvent.click(screen.getByRole("button", { name: "A hidden ball of yarn" }));
    fireEvent.click(screen.getByRole("button", { name: "Yarn found: 1 of 5." }));
    expect(useYarnStore.getState().found).toEqual(["gogo"]);
  });
});

describe("the yarn store", () => {
  it("hides a ball in the career and in every project", () => {
    expect([...YARN_IDS].sort()).toEqual(["career", ...projects.map((project) => project.id)].sort());
  });

  it("keeps only what makes sense out of storage", () => {
    expect(cleanYarn(null)).toEqual({ found: [], best: 0 });
    expect(cleanYarn({ found: ["gogo", "gogo", "sock"], best: "9" })).toEqual({ found: ["gogo"], best: 0 });
    useYarnStore.getState().find("sock");
    useYarnStore.getState().score(12.7);
    useYarnStore.getState().score(3);
    expect(useYarnStore.getState()).toMatchObject({ found: [], best: 12 });
  });
});
