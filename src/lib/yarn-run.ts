import { seeded } from "@/lib/pixel-sky";

// Yarn Run, the little game on the 404 page and at /play: the programmer cat runs, hops over bugs and flower pots and
// catches balls of yarn. Pure rules in cells and seconds; components/game/yarn-run.tsx draws them.

export const RUN = {
  cols: 160,
  floor: 56,
  /** The cat: his column, and the box that can bump into things (a little smaller than he looks). */
  catX: 12,
  catW: 20,
  catH: 16,
  startSpeed: 62,
  topSpeed: 125,
  /** Cells a second gained every second. */
  pickUp: 1.4,
  gravity: 440,
  leap: 155,
  /** One simulation step (s), so the game plays the same at any frame rate. */
  tick: 1 / 120,
} as const;

export type ThingKind = "bug" | "pot" | "yarn";

export interface Thing {
  readonly id: number;
  readonly kind: ThingKind;
  readonly x: number;
}

/** Each thing's box: its size and how far its feet are off the floor. */
export const THINGS: Readonly<Record<ThingKind, { readonly w: number; readonly h: number; readonly up: number }>> = {
  bug: { w: 9, h: 7, up: 0 },
  pot: { w: 9, h: 13, up: 0 },
  yarn: { w: 7, h: 7, up: 24 },
};

export interface RunState {
  readonly time: number;
  readonly distance: number;
  /** Cells the cat is off the floor, and how fast he is rising. */
  readonly up: number;
  readonly rise: number;
  readonly things: readonly Thing[];
  /** Cells to run before the next thing appears. */
  readonly nextIn: number;
  readonly made: number;
  readonly yarn: number;
  readonly seed: number;
  readonly over: boolean;
}

export function newRun(seed: number): RunState {
  return { time: 0, distance: 0, up: 0, rise: 0, things: [], nextIn: 40, made: 0, yarn: 0, seed, over: false };
}

export function speedAt(time: number): number {
  return Math.min(RUN.topSpeed, RUN.startSpeed + time * RUN.pickUp);
}

/** A point for every ten cells run, ten for every ball. */
export function points(run: RunState): number {
  return Math.floor(run.distance / 10) + run.yarn * 10;
}

/** He jumps from the floor only. */
export function jump(run: RunState): RunState {
  return run.over || run.up > 0 ? run : { ...run, rise: RUN.leap, up: 0.01 };
}

function touches(thing: Thing, up: number): boolean {
  const box = THINGS[thing.kind];
  // Bumps are forgiving (his paws and tail do not count), catches are generous.
  const slack = thing.kind === "yarn" ? 0 : 4;
  const across = thing.x + box.w > RUN.catX + slack && thing.x < RUN.catX + RUN.catW - slack;
  const down = box.up + box.h > up + (slack > 0 ? 2 : 0) && box.up < up + RUN.catH;
  return across && down;
}

function make(run: RunState): { readonly thing: Thing; readonly gap: number } {
  const random = seeded(run.seed + run.made * 7919);
  const roll = random();
  const kind: ThingKind = roll < 0.42 ? "bug" : roll < 0.72 ? "pot" : "yarn";
  // Far enough apart to land and leap again: at least 0.95 s of running, up to 1.75 s.
  const gap = speedAt(run.time) * (0.95 + random() * 0.8);
  return { thing: { id: run.made, kind, x: RUN.cols }, gap };
}

/** One tick of the game. */
export function tickRun(run: RunState): RunState {
  if (run.over) return run;
  const dt = RUN.tick;
  const moved = speedAt(run.time) * dt;
  const flying = run.up > 0;
  const up = flying ? Math.max(0, run.up + run.rise * dt) : 0;
  const rise = up > 0 ? run.rise - RUN.gravity * dt : 0;

  let things = run.things
    .map((thing) => ({ ...thing, x: thing.x - moved }))
    .filter((thing) => thing.x > -THINGS[thing.kind].w);
  let { nextIn, made } = run;
  nextIn -= moved;
  if (nextIn <= 0) {
    const next = make(run);
    things = [...things, next.thing];
    nextIn = next.gap;
    made += 1;
  }

  const hit = things.filter((thing) => touches(thing, up));
  const caught = hit.filter((thing) => thing.kind === "yarn");
  return {
    ...run,
    time: run.time + dt,
    distance: run.distance + moved,
    up,
    rise,
    things: caught.length > 0 ? things.filter((thing) => !caught.includes(thing)) : things,
    nextIn,
    made,
    yarn: run.yarn + caught.length,
    over: hit.length > caught.length,
  };
}

/** Plays `seconds` of the game; returns the state and the time left over for the next frame. */
export function advance(run: RunState, seconds: number): { readonly run: RunState; readonly rest: number } {
  // A hidden tab or a long hitch never fast-forwards the game.
  let rest = Math.min(Math.max(0, seconds), 0.1);
  let next = run;
  while (rest >= RUN.tick) {
    next = tickRun(next);
    rest -= RUN.tick;
  }
  return { run: next, rest };
}
