import { HEART } from "@/components/cat/sprites";
import type { SceneArt, SceneProps } from "@/components/story/story-stage";
import { At, type Box, Boxes, COLS, ENVELOPE, FOLDED, R, Room, ROWS, Sprite, StoryCat } from "@/components/story/props";
import { catOnPath, cell, ramp, type Stop, toss } from "@/lib/story";

/* The newsletter: new stories pile up, get sorted for one reader, pressed into a summary, and flown to the mailbox. */

const PATH: readonly Stop[] = [
  { at: 0, x: 24, y: 56 },
  { at: 0.2, x: 24, y: 56 },
  { at: 0.26, x: 32, y: 56 },
  { at: 0.36, x: 32, y: 56 },
  { at: 0.44, x: 92, y: 56 },
  { at: 0.62, x: 92, y: 56 },
  { at: 0.67, x: 110, y: 14, lift: 6 },
  { at: 0.72, x: 110, y: 14 },
  { at: 0.82, x: 150, y: 56, lift: 14 },
];

/** Interests, recency, popularity: a heart, a clock and a star over the three baskets. */
const HEART_ICON: readonly Box[] = [
  [1, 0, 2, 1, "--cat-heart"],
  [4, 0, 2, 1, "--cat-heart"],
  [0, 1, 7, 2, "--cat-heart"],
  [1, 3, 5, 1, "--cat-heart"],
  [2, 4, 3, 1, "--cat-heart"],
  [3, 5, 1, 1, "--cat-heart"],
];
const CLOCK_ICON: readonly Box[] = [
  [1, 0, 5, 7, "--cat-white"],
  [0, 1, 7, 5, "--cat-white"],
  [3, 1, 1, 3, "--cat-ink"],
  [3, 3, 2, 1, "--cat-ink"],
];
const STAR_ICON: readonly Box[] = [
  [3, 0, 1, 2, "--cat-amber"],
  [0, 2, 7, 1, "--cat-amber"],
  [1, 3, 5, 2, "--cat-amber"],
  [1, 5, 2, 1, "--cat-amber"],
  [4, 5, 2, 1, "--cat-amber"],
];
const BASKETS = [
  { x: 54, icon: HEART_ICON },
  { x: 72, icon: CLOCK_ICON },
  { x: 90, icon: STAR_ICON },
] as const;

const SET: readonly Box[] = [
  ...BASKETS.flatMap(({ x }): Box[] => [
    [x + 6, 40, 2, 22, "--scene-wood-dark"],
    [x + 1, 30, 12, 12, "--scene-wood-deep"],
    [x + 2, 31, 10, 10, "--scene-book"],
  ]),
  // the press
  [112, 30, 28, 4, "--scene-wood-deep"],
  [113, 31, 26, 2, "--cat-metal-shade"],
  [112, 34, 3, 38, "--scene-wood-deep"],
  [137, 34, 3, 38, "--scene-wood-deep"],
  [115, 64, 22, 8, "--cat-metal-shade"],
  [115, 64, 22, 1, "--cat-metal"],
  // the mailbox
  [180, 54, 3, 18, "--scene-wood-dark"],
  [172, 40, 20, 14, "--scene-wood-deep"],
  [173, 41, 18, 12, "--scene-pot"],
  [173, 41, 18, 2, "--scene-pot-dark"],
  [175, 45, 10, 2, "--cat-ink"],
];

/** The fronts of the baskets, over whatever lies in them. */
const FRONTS: readonly Box[] = BASKETS.flatMap(({ x }): Box[] => [
  [x, 62, 14, 10, "--scene-wood-deep"],
  [x + 1, 63, 12, 8, "--scene-wood-hi"],
  [x + 1, 65, 12, 1, "--scene-wood-dark"],
  [x + 1, 68, 12, 1, "--scene-wood-dark"],
]);

const PILE = 6;

/** One story: it drops onto the pile, waits, and is thrown into its basket (the top of the pile goes first). */
function Paper({ i, p }: { readonly i: number; readonly p: number }) {
  const fall = ramp(p, i * 0.025, i * 0.025 + 0.05);
  const turn = PILE - 1 - i;
  const go = ramp(p, 0.21 + turn * 0.025, 0.28 + turn * 0.025);
  if (fall <= 0 || go >= 1) return null;
  const rest = { x: 8 + (i % 2), y: 67 - i * 5 };
  const basket = BASKETS[i % BASKETS.length]!;
  const at = go > 0 ? toss(rest, { x: basket.x + 3, y: 63 }, 26, go) : { x: rest.x, y: cell(-6, rest.y, fall) };
  return (
    <At x={at.x} y={at.y}>
      <Boxes boxes={FOLDED} />
    </At>
  );
}

function Newsletter({ progress: p, back }: SceneProps) {
  const cat = catOnPath(PATH, p);
  // Three strokes of the press, down and up again.
  const strokes = ramp(p, 0.44, 0.58) * 3;
  const down = strokes < 3 ? 1 - Math.abs((strokes % 1) * 2 - 1) : 0;
  const pressed = Math.floor(strokes);
  const head = cell(36, 45 + pressed * 4, down);
  const flight = ramp(p, 0.66, 0.83);
  const mail = toss({ x: 121, y: 56 }, { x: 175, y: 42 }, 30, flight);
  const flag = ramp(p, 0.84, 0.88);
  const love = ramp(p, 0.88, 1);
  return (
    <>
      <Room />
      <Boxes boxes={SET} />
      {BASKETS.map(({ x, icon }) => (
        <At key={x} x={x + 4} y={33}>
          <Boxes boxes={icon} />
        </At>
      ))}
      {Array.from({ length: PILE }, (_, i) => (
        <Paper key={i} i={i} p={p} />
      ))}
      <Boxes boxes={FRONTS} />
      {/* Under the press: a long story, a third shorter with every stroke. */}
      {p > 0.4 && p < 0.6 ? (
        <>
          <R x={119} y={50 + pressed * 4} w={14} h={14 - pressed * 4} c="--cat-white" />
          {Array.from({ length: 6 - pressed * 2 }, (_, i) => (
            <R key={i} x={121} y={52 + pressed * 4 + i * 2} w={i % 2 ? 8 : 10} h={1} c="--cat-metal-shade" />
          ))}
        </>
      ) : null}
      <R x={125} y={34} w={2} h={head - 34} c="--cat-metal" />
      <R x={116} y={head} w={20} h={5} c="--scene-wood-deep" />
      <R x={117} y={head + 1} w={18} h={2} c="--cat-amber" />
      <R x={192} y={cell(46, 34, flag)} w={3} h={cell(3, 12, flag)} c="--scene-bulb-red" />
      <StoryCat at={cat} back={back} proud={p > 0.88} />
      {p >= 0.6 && flight < 1 ? (
        <At x={mail.x} y={mail.y}>
          <Boxes boxes={ENVELOPE} />
        </At>
      ) : null}
      {[0, 1, 2].map((i) => {
        const rise = ramp(love, i * 0.2, i * 0.2 + 0.5);
        return rise > 0 ? (
          <At key={i} x={172 + i * 7} y={36 - cell(0, 14 + (i % 2) * 7, rise)}>
            <Sprite map={HEART} />
          </At>
        ) : null;
      })}
    </>
  );
}

export const newsletterScene: SceneArt = {
  cols: COLS,
  rows: ROWS,
  focus: (p) =>
    catOnPath(PATH, p).x + 10 + cell(0, 18, ramp(p, 0.2, 0.26)) - cell(0, 2, ramp(p, 0.36, 0.44)) - cell(0, 10, ramp(p, 0.62, 0.8)) + cell(0, 10, ramp(p, 0.8, 0.86)),
  draw: Newsletter,
};
