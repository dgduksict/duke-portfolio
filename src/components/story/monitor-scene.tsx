import type { SceneArt, SceneProps } from "@/components/story/story-stage";
import { At, type Box, Boxes, COLS, FOLDED, R, Room, ROWS, Sign, StoryCat } from "@/components/story/props";
import { catOnPath, cell, ramp, type Stop, toss } from "@/lib/story";

/* The similarity monitor: detective work. Collect the papers, file them, sweep for the nearest, compare, score. */

const PATH: readonly Stop[] = [
  { at: 0, x: 0, y: 56 },
  { at: 0.03, x: 0, y: 56 },
  { at: 0.18, x: 42, y: 56 },
  { at: 0.38, x: 42, y: 56 },
  { at: 0.44, x: 66, y: 14, lift: 8 },
  { at: 0.58, x: 66, y: 14 },
  { at: 0.66, x: 104, y: 56, lift: 8 },
  { at: 0.72, x: 122, y: 56 },
  { at: 0.8, x: 122, y: 56 },
  { at: 0.86, x: 154, y: 56 },
];

const STANDS = [
  { x: 4, colour: "--scene-bulb-red" },
  { x: 22, colour: "--scene-bulb-blue" },
  { x: 40, colour: "--scene-bulb-green" },
] as const;

const SET: readonly Box[] = [
  ...STANDS.flatMap(({ x, colour }): Box[] => [
    [x, 28, 14, 16, "--scene-wood-deep"],
    [x + 1, 29, 12, 4, colour],
    [x + 1, 33, 12, 10, "--scene-wood-hi"],
  ]),
  // the filing cabinet
  [64, 30, 30, 42, "--scene-wood-deep"],
  [65, 31, 28, 40, "--cat-metal-shade"],
  // the board of candidates
  [100, 8, 40, 42, "--scene-wood"],
  [101, 9, 38, 40, "--scene-wood-dark"],
  // the score
  [146, 45, 50, 9, "--scene-wood-deep"],
  [147, 46, 48, 7, "--cat-ink"],
];

const GRID = Array.from({ length: 20 }, (_, i) => ({ x: 104 + (i % 5) * 7, y: 12 + Math.floor(i / 5) * 9 }));
const MATCHES = new Set([3, 6, 8, 12, 14, 17]);

/** A made-up score: the scene shows how the meter works, not a real pair of articles. */
const SCORE = 87;

const LENS: readonly Box[] = [
  [2, 0, 7, 1, "--cat-ink"],
  [2, 10, 7, 1, "--cat-ink"],
  [0, 2, 1, 7, "--cat-ink"],
  [10, 2, 1, 7, "--cat-ink"],
  [1, 1, 1, 1, "--cat-ink"],
  [9, 1, 1, 1, "--cat-ink"],
  [1, 9, 1, 1, "--cat-ink"],
  [9, 9, 2, 2, "--cat-ink"],
  [11, 11, 2, 2, "--scene-pot"],
  [13, 13, 2, 2, "--scene-pot"],
  [3, 2, 2, 1, "--cat-white"],
  [2, 3, 1, 2, "--cat-white"],
];

/** Lines of the two papers, and whether both say the same thing there. */
const LINES = [
  { y: 0, w: 14, same: true },
  { y: 4, w: 12, same: false },
  { y: 7, w: 14, same: true },
  { y: 10, w: 9, same: true },
  { y: 13, w: 13, same: false },
  { y: 16, w: 11, same: true },
] as const;

function Monitor({ progress: p, back }: SceneProps) {
  const cat = catOnPath(PATH, p);
  const filed = Math.floor(ramp(p, 0.24, 0.4) * 12);
  const sweep = ramp(p, 0.42, 0.6);
  const row = Math.min(3, Math.floor(sweep * 4));
  const along = (sweep * 4) % 1;
  const show = ramp(p, 0.6, 0.66);
  const compared = Math.floor(ramp(p, 0.66, 0.8) * LINES.length);
  const score = Math.round(ramp(p, 0.82, 0.96) * SCORE);
  return (
    <>
      <Room />
      <Boxes boxes={SET} />
      {STANDS.map(({ x }, i) => {
        const go = ramp(p, 0.06 + i * 0.05, 0.2 + i * 0.05);
        const at = toss({ x: x + 3, y: 36 }, { x: 74, y: 34 + i * 10 }, 22, go);
        return (
          <g key={x}>
            <At x={x + 3} y={36}>
              <Boxes boxes={FOLDED} />
            </At>
            {go > 0 && go < 1 ? (
              <At x={at.x} y={at.y}>
                <Boxes boxes={FOLDED} />
              </At>
            ) : null}
          </g>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const on = i < filed;
        return (
          <At key={i} x={67 + (i % 3) * 8} y={33 + Math.floor(i / 3) * 9}>
            <R x={0} y={0} w={8} h={8} c="--scene-wood-deep" />
            <R x={1} y={1} w={6} h={6} c={on ? "--cat-screen" : "--scene-wood"} />
            <R x={3} y={3} w={2} h={2} c={on ? "--cat-glow" : "--scene-wood-dark"} />
          </At>
        );
      })}
      {GRID.map(({ x, y }, i) => {
        // Found once the lens has passed over it (it runs back on every other row).
        const at = Math.floor(i / 5) % 2 === 0 ? i % 5 : 4 - (i % 5);
        const hit = MATCHES.has(i) && sweep * 4 > Math.floor(i / 5) + (at + 0.5) / 5;
        return (
          <At key={i} x={x} y={y}>
            <R x={0} y={0} w={5} h={7} c={hit ? "--cat-amber" : "--cat-white"} />
            <R x={1} y={1} w={3} h={1} c="--cat-ink" />
            <R x={1} y={3} w={3} h={1} c={hit ? "--cat-ink" : "--cat-metal-shade"} />
          </At>
        );
      })}
      {sweep > 0 && sweep < 1 ? (
        <At x={row % 2 === 0 ? cell(100, 128, along) : cell(128, 100, along)} y={9 + row * 9}>
          <Boxes boxes={LENS} />
        </At>
      ) : null}
      {show > 0
        ? [150, 174].map((x, paper) => (
            <At key={x} x={x} y={cell(-30, 12, show)}>
              <R x={0} y={0} w={20} h={26} c="--scene-wood-deep" />
              <R x={1} y={1} w={18} h={24} c="--cat-white" />
              {LINES.map(({ y, w, same }, i) => (
                <R
                  key={y}
                  x={3}
                  y={4 + y}
                  w={same || paper === 0 ? w : w - 5}
                  h={i === 0 ? 2 : 1}
                  c={same && i < compared ? "--cat-amber" : "--cat-metal-shade"}
                />
              ))}
            </At>
          ))
        : null}
      {LINES.map(({ y, same }, i) =>
        same && i < compared ? <R key={y} x={170} y={16 + y} w={4} h={1} c="--cat-amber" /> : null,
      )}
      <R x={148} y={47} w={cell(0, 46, score / 100)} h={5} c={score > 70 ? "--scene-bulb-red" : "--scene-bulb-amber"} />
      {score > 0 ? (
        <Sign x={180} y={69} c="--ink">
          {String(score)}
        </Sign>
      ) : null}
      <StoryCat at={cat} back={back} proud={p > 0.95} />
    </>
  );
}

export const monitorScene: SceneArt = {
  cols: COLS,
  rows: ROWS,
  focus: (p) => catOnPath(PATH, p).x + 10 + cell(0, 36, ramp(p, 0.44, 0.48)) + cell(0, 6, ramp(p, 0.6, 0.7)) - cell(0, 36, ramp(p, 0.8, 0.86)),
  draw: Monitor,
};
