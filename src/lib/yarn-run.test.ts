import { describe, expect, it } from "vitest";
import { advance, jump, newRun, points, RUN, type RunState, speedAt, THINGS, tickRun } from "@/lib/yarn-run";

const play = (run: RunState, seconds: number): RunState => {
  let next = run;
  for (let t = 0; t < seconds; t += RUN.tick) next = tickRun(next);
  return next;
};

/** Jumps when something is close enough to need it: about how a person plays. */
const pilot = (run: RunState): RunState => {
  const speed = speedAt(run.time);
  const near = run.things.some(
    (thing) => thing.kind !== "yarn" && thing.x > RUN.catX && thing.x - RUN.catX - RUN.catW < speed * 0.12,
  );
  return tickRun(near ? jump(run) : run);
};

describe("yarn run", () => {
  it("jumps from the floor only, and lands again", () => {
    const up = play(jump(newRun(1)), 0.2);
    expect(up.up).toBeGreaterThan(THINGS.pot.h);
    expect(jump(up)).toBe(up);
    expect(play(up, 0.8).up).toBe(0);
  });

  it("ends on a bug, and not on a bug jumped over", () => {
    const bug = { ...newRun(1), nextIn: 9999, things: [{ id: 0, kind: "bug" as const, x: 50 }] };
    expect(play(bug, 1).over).toBe(true);
    const clear = play(jump(play(bug, 0.15)), 1);
    expect(clear.over).toBe(false);
    expect(clear.things).toHaveLength(0);
  });

  it("scores the yarn he catches in the air, and lets him run under it", () => {
    const yarn = { ...newRun(1), nextIn: 9999, things: [{ id: 0, kind: "yarn" as const, x: 50 }] };
    const caught = play(jump(play(yarn, 0.1)), 1);
    expect(caught.yarn).toBe(1);
    expect(points(caught)).toBe(Math.floor(caught.distance / 10) + 10);
    const under = play(yarn, 1.5);
    expect(under.yarn).toBe(0);
    expect(under.over).toBe(false);
  });

  it("can always be played on: a simple pilot lasts a minute on any seed", () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      let run = newRun(seed * 101);
      while (run.time < 60 && !run.over) run = pilot(run);
      expect(run.over, `seed ${seed} at ${run.time.toFixed(1)}s`).toBe(false);
    }
  });

  it("never fast-forwards after a hitch, and stops once over", () => {
    expect(advance(newRun(1), 30).run.time).toBeLessThanOrEqual(0.1 + RUN.tick);
    const over = { ...newRun(1), over: true };
    expect(tickRun(over)).toBe(over);
    expect(jump(over)).toBe(over);
  });
});
