import type { SceneArt, SceneProps } from "@/components/story/story-stage";
import { At, type Box, Boxes, COLS, FOLDED, PAGE, R, Room, ROWS, StoryCat } from "@/components/story/props";
import { catOnPath, cell, ramp, type Stop, toss } from "@/lib/story";

/* Gogo.mn: a story leaves the newsroom, goes through the API and the embeddings, and lights the readers' windows. */

const PATH: readonly Stop[] = [
  { at: 0, x: 32, y: 56 },
  { at: 0.16, x: 32, y: 56 },
  { at: 0.24, x: 44, y: 56 },
  { at: 0.38, x: 44, y: 56 },
  { at: 0.44, x: 66, y: 18, lift: 8 },
  { at: 0.56, x: 66, y: 18 },
  { at: 0.64, x: 98, y: 56, lift: 6 },
  { at: 0.72, x: 134, y: 56 },
  { at: 0.82, x: 134, y: 56 },
  { at: 0.88, x: 148, y: 56 },
];

const SET: readonly Box[] = [
  // the newsroom desk: a screen, a printer
  [4, 54, 28, 3, "--scene-wood-hi"],
  [6, 57, 3, 15, "--scene-wood-dark"],
  [27, 57, 3, 15, "--scene-wood-dark"],
  [5, 38, 15, 13, "--scene-wood-deep"],
  [6, 39, 13, 10, "--cat-screen"],
  [10, 51, 5, 3, "--scene-wood-deep"],
  [7, 41, 8, 1, "--cat-glow"],
  [7, 43, 10, 1, "--cat-metal"],
  [7, 45, 6, 1, "--cat-metal"],
  [21, 48, 11, 6, "--cat-metal-shade"],
  [22, 47, 9, 2, "--scene-wood-deep"],
  // the API rack
  [66, 34, 20, 38, "--scene-wood-deep"],
  [67, 35, 18, 36, "--cat-screen"],
  // the embedding board
  [94, 10, 34, 34, "--scene-wood"],
  [95, 11, 32, 32, "--cat-ink"],
  // the site
  [132, 16, 32, 32, "--scene-wood-deep"],
  [133, 17, 30, 4, "--cat-metal-shade"],
  [134, 18, 2, 2, "--scene-bulb-red"],
  [137, 18, 2, 2, "--scene-bulb-amber"],
  [140, 18, 2, 2, "--scene-bulb-green"],
  [133, 21, 30, 26, "--cat-white"],
  // the readers' building
  [170, 10, 28, 62, "--scene-book"],
  [169, 8, 30, 3, "--scene-wood-deep"],
  [180, 62, 8, 10, "--scene-wood-deep"],
];

type Point = readonly [x: number, y: number];

/** Articles as points; the last three are the story's neighbours. */
const POINTS: readonly Point[] = [
  [99, 16], [118, 15], [123, 24], [98, 33], [105, 38], [120, 38], [101, 24], [118, 21], [117, 33], [104, 31],
];
const HUB: Point = [111, 26];
const NEAR = POINTS.slice(-3);

/** The page fills in block by block. */
const BLOCKS: readonly Box[] = [
  [135, 23, 16, 10, "--scene-book"],
  [153, 23, 8, 2, "--cat-ink"],
  [153, 27, 8, 1, "--cat-metal-shade"],
  [153, 30, 6, 1, "--cat-metal-shade"],
  [135, 35, 8, 6, "--cat-amber"],
  [145, 35, 7, 6, "--scene-leaf"],
  [154, 35, 7, 6, "--scene-pot"],
  [135, 43, 26, 1, "--cat-metal-shade"],
];

/** A dotted line that grows from one point to another. */
function Dots({ from, to, t }: { readonly from: Point; readonly to: Point; readonly t: number }) {
  const n = 4;
  return Array.from({ length: Math.round(n * t) }, (_, i) => {
    const k = (i + 1) / (n + 1);
    return <R key={i} x={cell(from[0], to[0], k)} y={cell(from[1], to[1], k)} w={1} h={1} c="--cat-glow" />;
  });
}

function Gogo({ progress: p, back }: SceneProps) {
  const cat = catOnPath(PATH, p);
  const printed = ramp(p, 0.01, 0.13);
  const fed = ramp(p, 0.25, 0.32);
  const paper = fed > 0 ? toss({ x: 60, y: 62 }, { x: 72, y: 44 }, 14, fed) : { x: cat.x + 16, y: cat.y + 7 };
  const leds = Math.floor(ramp(p, 0.3, 0.4) * 12);
  const stars = Math.floor(ramp(p, 0.42, 0.5) * POINTS.length);
  const near = ramp(p, 0.5, 0.58);
  const blocks = Math.floor(ramp(p, 0.62, 0.78) * BLOCKS.length);
  const lit = Math.floor(ramp(p, 0.82, 0.97) * 20);
  return (
    <>
      <Room />
      <Boxes boxes={SET} />
      {p < 0.16 ? (
        <At x={22} y={47 - cell(0, 11, printed)}>
          <R x={0} y={0} w={9} h={cell(0, 11, printed)} c="--cat-white" />
          <R x={1} y={2} w={printed > 0.4 ? 7 : 0} h={1} c="--cat-ink" />
          <R x={1} y={5} w={printed > 0.8 ? 7 : 0} h={1} c="--cat-metal-shade" />
        </At>
      ) : null}
      {Array.from({ length: 6 }, (_, row) => (
        <g key={row}>
          <R x={69} y={37 + row * 6} w={14} h={4} c="--cat-ink" />
          <R x={70} y={38 + row * 6} w={2} h={2} c={leds > row * 2 ? "--scene-bulb-green" : "--cat-rim"} />
          <R x={74} y={38 + row * 6} w={7} h={1} c={leds > row * 2 + 1 ? "--cat-glow" : "--cat-rim"} />
        </g>
      ))}
      {POINTS.map(([x, y], i) => (
        <R
          key={i}
          x={x}
          y={y}
          w={2}
          h={2}
          c={i >= stars ? "--cat-rim" : near > 0.6 && i >= POINTS.length - NEAR.length ? "--cat-glow" : "--scene-bulb-blue"}
        />
      ))}
      {near > 0 ? (
        <>
          <R x={HUB[0] - 1} y={HUB[1] - 1} w={4} h={4} c="--cat-heart" />
          {NEAR.map((to) => (
            <Dots key={to.join()} from={HUB} to={to} t={near} />
          ))}
        </>
      ) : null}
      <Boxes boxes={BLOCKS.slice(0, blocks)} />
      {Array.from({ length: 20 }, (_, i) => (
        // The windows light in a scattered order, not row by row.
        <R
          key={i}
          x={173 + (i % 4) * 6}
          y={15 + Math.floor(i / 4) * 9}
          w={4}
          h={5}
          c={(i * 7) % 20 < lit ? "--cat-glow" : "--cat-ink"}
        />
      ))}
      <StoryCat at={cat} back={back} proud={p > 0.94} />
      {p >= 0.16 && fed < 1 ? (
        <At x={paper.x} y={paper.y}>
          <Boxes boxes={FOLDED} />
        </At>
      ) : null}
      {[0, 1, 2].map((i) => {
        const go = ramp(p, 0.78 + i * 0.03, 0.86 + i * 0.03);
        const at = toss({ x: 150, y: 28 }, { x: 180, y: 18 + i * 14 }, 12, go);
        return go > 0 && go < 1 ? (
          <At key={i} x={at.x} y={at.y}>
            <Boxes boxes={PAGE} />
          </At>
        ) : null;
      })}
    </>
  );
}

export const gogoScene: SceneArt = {
  cols: COLS,
  rows: ROWS,
  focus: (p) => catOnPath(PATH, p).x + 10 + cell(0, 24, ramp(p, 0.44, 0.5)) - cell(0, 14, ramp(p, 0.56, 0.64)) + cell(0, 16, ramp(p, 0.8, 0.9)),
  draw: Gogo,
};
