// The scroll stories: a scene is a pure picture of one number, its progress from 0 to 1. This file holds the numbers
// and the pure rules (where a scroll position lands, where the cat is, how a prop moves); the scroll listener lives in
// components/story/use-story.ts and the pictures in components/story/*-scene.tsx.

/** Every scene moves in this many whole frames, so a scroll of a pixel or two redraws nothing. */
export const STORY_FRAMES = 240;

/** `v` clamped to [0, 1]; NaN counts as 0. */
export const clamp01 = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);

export interface TrackBox {
  /** The track's top edge from the viewport's top, in px. */
  readonly top: number;
  readonly height: number;
  /** The pinned stage: its height, and how far below the viewport's top it sticks. */
  readonly stageHeight: number;
  readonly stick: number;
  readonly viewport: number;
}

/**
 * How far through its story a track is. A track taller than its stage pins it, and the story runs while it is pinned.
 * One that does not pin (a short window) runs as the stage crosses the viewport instead, so it still plays.
 */
export function trackProgress({ top, height, stageHeight, stick, viewport }: TrackBox): number {
  const travel = height - stageHeight;
  if (travel > 8) return clamp01((stick - top) / travel);
  return clamp01((viewport - top - stageHeight / 2) / viewport);
}

/** Progress snapped down to whole frames (1 only at the very end). */
export function snapFrame(progress: number, frames: number = STORY_FRAMES): number {
  return Math.floor(clamp01(progress) * frames) / frames;
}

/** Which of `count` equal beats `progress` is in, and how far through that beat it is. */
export function beatAt(progress: number, count: number): { readonly index: number; readonly local: number } {
  const at = clamp01(progress) * count;
  const index = Math.min(count - 1, Math.floor(at));
  return { index, local: clamp01(at - index) };
}

/** 0 before `from`, 1 after `to`, even in between. */
export function ramp(progress: number, from: number, to: number): number {
  if (to <= from) return progress >= to ? 1 : 0;
  return clamp01((progress - from) / (to - from));
}

/** A whole cell between `a` and `b`. */
export function cell(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * clamp01(t));
}

/** A thrown thing: straight along x, up and over by `lift` cells along y. */
export function toss(from: Spot, to: Spot, lift: number, t: number): Spot {
  const k = clamp01(t);
  return {
    x: cell(from.x, to.x, k),
    y: Math.round(from.y + (to.y - from.y) * k - 4 * lift * k * (1 - k)),
  };
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** Where the cat stands at a moment of the story. `lift` makes the way there a jump that high. */
export interface Stop extends Spot {
  readonly at: number;
  readonly lift?: number;
}

export interface CatAt extends Spot {
  readonly pose: "sit" | "run" | "jump";
  /** Which way the leg he is on goes: 1 right, -1 left. */
  readonly dir: 1 | -1;
}

/** The cat's place and pose on a path of stops (in order of `at`): still between equal stops, else on the move. */
export function catOnPath(path: readonly Stop[], progress: number): CatAt {
  const first = path[0]!;
  if (progress <= first.at) return { x: first.x, y: first.y, pose: "sit", dir: 1 };
  for (let i = 1; i < path.length; i += 1) {
    const from = path[i - 1]!;
    const to = path[i]!;
    if (progress >= to.at) continue;
    const dir = to.x < from.x ? -1 : 1;
    if (from.x === to.x && from.y === to.y) return { x: to.x, y: to.y, pose: "sit", dir };
    const spot = toss(from, to, to.lift ?? 0, ramp(progress, from.at, to.at));
    return { ...spot, pose: to.lift === undefined ? "run" : "jump", dir };
  }
  const last = path[path.length - 1]!;
  return { x: last.x, y: last.y, pose: "sit", dir: 1 };
}
