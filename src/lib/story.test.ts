import { describe, expect, it } from "vitest";
import { beatAt, catOnPath, ramp, snapFrame, type Stop, STORY_FRAMES, toss, trackProgress } from "@/lib/story";

const box = { height: 2000, stageHeight: 400, stick: 100, viewport: 800 };

describe("trackProgress", () => {
  it("runs from 0 to 1 exactly while the stage is pinned", () => {
    expect(trackProgress({ ...box, top: 700 })).toBe(0);
    expect(trackProgress({ ...box, top: 100 })).toBe(0);
    expect(trackProgress({ ...box, top: -700 })).toBe(0.5);
    expect(trackProgress({ ...box, top: -1500 })).toBe(1);
    expect(trackProgress({ ...box, top: -9000 })).toBe(1);
  });

  it("follows the stage across the viewport when the track does not pin", () => {
    const loose = { ...box, height: 400 };
    expect(trackProgress({ ...loose, top: 800 })).toBe(0);
    expect(trackProgress({ ...loose, top: 200 })).toBe(0.5);
    expect(trackProgress({ ...loose, top: -400 })).toBe(1);
  });
});

describe("snapFrame", () => {
  it("snaps down to whole frames and survives NaN", () => {
    expect(snapFrame(0.5 + 0.4 / STORY_FRAMES)).toBe(0.5);
    expect(snapFrame(1)).toBe(1);
    expect(snapFrame(Number.NaN)).toBe(0);
  });
});

describe("beats and ramps", () => {
  it("splits a story into equal beats and stays on the last one", () => {
    expect(beatAt(0, 4)).toEqual({ index: 0, local: 0 });
    expect(beatAt(0.375, 4)).toEqual({ index: 1, local: 0.5 });
    expect(beatAt(1, 4)).toEqual({ index: 3, local: 1 });
  });

  it("ramps between two moments, and steps when they are the same", () => {
    expect(ramp(0.1, 0.2, 0.4)).toBe(0);
    expect(ramp(0.3, 0.2, 0.4)).toBeCloseTo(0.5);
    expect(ramp(0.5, 0.2, 0.4)).toBe(1);
    expect(ramp(0.2, 0.2, 0.2)).toBe(1);
  });

  it("tosses in whole cells, up and over", () => {
    expect(toss({ x: 0, y: 10 }, { x: 9, y: 10 }, 8, 0)).toEqual({ x: 0, y: 10 });
    expect(toss({ x: 0, y: 10 }, { x: 9, y: 10 }, 8, 0.5)).toEqual({ x: 5, y: 2 });
    expect(toss({ x: 0, y: 10 }, { x: 9, y: 10 }, 8, 1)).toEqual({ x: 9, y: 10 });
  });
});

describe("catOnPath", () => {
  const path: readonly Stop[] = [
    { at: 0.1, x: 0, y: 50 },
    { at: 0.3, x: 20, y: 50 },
    { at: 0.5, x: 20, y: 50 },
    { at: 0.7, x: 10, y: 30, lift: 10 },
  ];

  it("waits, runs, sits and jumps, and faces where he is going", () => {
    expect(catOnPath(path, 0)).toEqual({ x: 0, y: 50, pose: "sit", dir: 1 });
    expect(catOnPath(path, 0.2)).toMatchObject({ x: 10, y: 50, pose: "run", dir: 1 });
    expect(catOnPath(path, 0.4)).toMatchObject({ x: 20, pose: "sit" });
    expect(catOnPath(path, 0.6)).toEqual({ x: 15, y: 30, pose: "jump", dir: -1 });
    expect(catOnPath(path, 1)).toMatchObject({ x: 10, y: 30, pose: "sit" });
  });
});
