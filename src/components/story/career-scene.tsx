import { memo } from "react";
import { Ridge, Skyline } from "@/components/scene/skyline";
import type { SceneArt, SceneProps } from "@/components/story/story-stage";
import { At, type Box, Boxes, CAT_H, R, Sign, StoryCat } from "@/components/story/props";
import { bandRows, pixelStars, quantizeBands } from "@/lib/pixel-sky";
import { skyAt } from "@/lib/sky";
import { catOnPath, cell, ramp, type Stop } from "@/lib/story";
import { sunPosition, ULAANBAATAR } from "@/lib/sun";

/*
 * The career as a run over Ulaanbaatar's roofs, one building a job, oldest first. One day passes from the first roof to
 * the last, in the hero window's own sky colours: dawn over 2024, night over the two jobs he runs between today.
 */

const COLS = 320;
const ROWS = 96;
const INK = "#14122a";
const PAPER = "#fff6e0";
const AMBER = "#e9a420";

/** The roofs, left to right: where each stands, how high, and the name on it. */
const ROOFS = [
  { x: 6, w: 60, y: 66, name: "NumadLabs", wall: "#6b4a3a" },
  { x: 86, w: 60, y: 58, name: "ErchimLabs", wall: "#4c5a45" },
  { x: 168, w: 56, y: 48, name: "MobiCom", wall: "#3f4c78" },
  { x: 240, w: 76, y: 48, name: "Mongol Content", wall: "#7a4038" },
] as const;

/** A spot on a roof, `x` cells in from its left edge. */
const on = (roof: 0 | 1 | 2 | 3, x: number) => ({ x: ROOFS[roof].x + x, y: ROOFS[roof].y - CAT_H });

const PATH: readonly Stop[] = [
  { at: 0, ...on(0, 2) },
  { at: 0.16, ...on(0, 38) },
  { at: 0.24, ...on(1, 2), lift: 14 },
  { at: 0.42, ...on(1, 38) },
  { at: 0.5, ...on(2, 2), lift: 14 },
  { at: 0.66, ...on(2, 34) },
  { at: 0.74, ...on(3, 2), lift: 14 },
  { at: 0.8, ...on(3, 10) },
  { at: 0.82, ...on(3, 10) },
  // Two jobs at once: back over and back again.
  { at: 0.88, ...on(2, 34), lift: 16 },
  { at: 0.9, ...on(2, 34) },
  { at: 0.96, ...on(3, 10), lift: 16 },
];

/** Steps of the day, dawn to night, by the clock of an autumn day in Ulaanbaatar. */
const STEPS = 40;
const DAWN = Date.parse("2026-09-21T22:15:00Z");
const DAY_MS = 15.5 * 3_600_000;
/** The share of the run by which the sun has set; the moon rises after it. */
const SUNSET = 0.82;
const BANDS = 14;
const BAND_ROWS = bandRows(ROWS, BANDS);
const STARS = pixelStars(2024, 70, COLS, 50);

/** A sun or a moon: a square disc with its corners off. */
function Disc({ x, y, c }: { readonly x: number; readonly y: number; readonly c: string }) {
  return (
    <>
      <R x={x - 3} y={y - 5} w={7} h={11} c={c} />
      <R x={x - 5} y={y - 3} w={11} h={7} c={c} />
    </>
  );
}

/** The sky and the far city for one step of the day (the costly part, redrawn only when the step changes). */
const Backdrop = memo(function Backdrop({ step }: { readonly step: number }) {
  const day = step / STEPS;
  const when = new Date(DAWN + DAY_MS * day);
  const sky = skyAt(sunPosition(when, ULAANBAATAR.latitude, ULAANBAATAR.longitude));
  // The sun crosses the whole run on its own arc, so it can be followed from the first roof to the last.
  const arc = Math.min(1, day / SUNSET);
  return (
    <>
      {quantizeBands(sky, BANDS).map((fill, i) => (
        <rect key={i} x={0} y={BAND_ROWS[i]?.y} width={COLS} height={BAND_ROWS[i]?.h} fill={fill} />
      ))}
      {sky.stars > 0 ? (
        <g fill="#fff8e0" opacity={sky.stars.toFixed(2)}>
          {STARS.map((star) => (
            <rect key={`${star.x}.${star.y}`} x={star.x} y={star.y} width={1} height={1} />
          ))}
        </g>
      ) : null}
      {arc < 1 ? (
        <Disc x={cell(24, 300, arc)} y={cell(76, 10, Math.sin(Math.PI * arc))} c="#fff7dc" />
      ) : (
        <Disc x={232} y={cell(50, 14, ramp(day, SUNSET, 1))} c="#f4ecd0" />
      )}
      <Ridge sky={sky} cols={COLS} rows={ROWS} maxH={40} />
      <Skyline sky={sky} cols={COLS} rows={ROWS} />
    </>
  );
});

const WALLS: readonly Box[] = ROOFS.flatMap(({ x, w, y, wall }): Box[] => [
  [x, y + 3, w, ROWS - y, wall],
  [x + w - 3, y + 3, 3, ROWS - y, INK],
  [x - 2, y, w + 4, 3, INK],
  [x - 1, y, w + 2, 1, "#d8b48a"],
  [x + 2, y + 6, w - 6, 13, INK],
]);

/** Windows under each sign, three storeys where they fit. */
const PANES = ROOFS.flatMap(({ x, w, y }) => {
  const across = Math.floor((w - 8) / 8);
  return Array.from({ length: across * 3 }, (_, i) => ({
    x: x + 4 + (i % across) * 8,
    y: y + 22 + Math.floor(i / across) * 8,
  })).filter((pane) => pane.y < ROWS);
});

/** One block of a chain. */
function Block({ x, y, c }: { readonly x: number; readonly y: number; readonly c: string }) {
  return (
    <>
      <R x={x} y={y} w={8} h={8} c={INK} />
      <R x={x + 1} y={y + 1} w={6} h={6} c={c} />
      <R x={x + 2} y={y + 2} w={2} h={2} c={PAPER} />
    </>
  );
}

function Career({ progress: p, back }: SceneProps) {
  const dusk = ramp(p, 0.62, 0.9);
  const chain = Math.floor(ramp(p, 0, 0.14) * 4);
  const robot = p > 0.32;
  const waves = p > 0.5 ? Math.floor(p * 56) % 4 : 0;
  const news = ramp(p, 0.72, 0.82);
  return (
    <>
      <Backdrop step={Math.floor(p * STEPS)} />
      <Boxes boxes={WALLS} />
      {ROOFS.map((roof) => (
        <Sign key={roof.name} x={roof.x + 4} y={roof.y + 16} c="#ffe58a">
          {roof.name}
        </Sign>
      ))}
      {PANES.map((pane, i) => (
        <R key={i} x={pane.x} y={pane.y} w={4} h={5} c={(i * 5) % 17 < dusk * 14 ? "#ffd45c" : INK} />
      ))}
      {/* NumadLabs: blocks that chain together overhead. */}
      {Array.from({ length: chain }, (_, i) => (
        <g key={i}>
          <Block x={14 + i * 13} y={30} c={AMBER} />
          <R x={9 + i * 13} y={33} w={i > 0 ? 5 : 0} h={2} c={PAPER} />
        </g>
      ))}
      {/* ErchimLabs: the chain goes on, and a small robot wakes up beside it. */}
      {p > 0.26 ? (
        <>
          <Block x={98} y={24} c={AMBER} />
          <R x={106} y={27} w={5} h={2} c={PAPER} />
          <Block x={111} y={24} c="#6cbf4a" />
        </>
      ) : null}
      <At x={134} y={44}>
        <R x={4} y={1} w={1} h={2} c={INK} />
        <R x={3} y={0} w={3} h={1} c={robot ? "#e0513b" : INK} />
        <R x={0} y={3} w={9} h={7} c="#cdc4b0" />
        <R x={2} y={5} w={2} h={2} c={robot ? "#4e8fe0" : INK} />
        <R x={6} y={5} w={2} h={2} c={robot ? "#4e8fe0" : INK} />
        <R x={1} y={10} w={7} h={4} c="#8f8570" />
      </At>
      {/* MobiCom: a mast that starts to send. */}
      <At x={214} y={22}>
        <R x={2} y={0} w={1} h={26} c={INK} />
        <R x={0} y={12} w={5} h={1} c={INK} />
        <R x={-1} y={20} w={7} h={1} c={INK} />
        <R x={1} y={-2} w={3} h={3} c="#e0513b" />
        {[1, 2, 3].map((i) =>
          i <= waves ? (
            <g key={i}>
              <R x={2 + i * 3} y={-1 - i} w={1} h={3 + i * 2} c={PAPER} />
              <R x={2 - i * 3} y={-1 - i} w={1} h={3 + i * 2} c={PAPER} />
            </g>
          ) : null,
        )}
      </At>
      {/* Mongol Content: the news screen goes on. */}
      <At x={278} y={18}>
        <R x={4} y={22} w={2} h={8} c={INK} />
        <R x={28} y={22} w={2} h={8} c={INK} />
        <R x={0} y={0} w={34} h={22} c={INK} />
        <R x={1} y={1} w={32} h={cell(0, 20, news)} c={PAPER} />
        <R x={3} y={3} w={news > 0.4 ? 28 : 0} h={3} c="#e0513b" />
        <R x={3} y={8} w={news > 0.7 ? 12 : 0} h={10} c="#3b4f8a" />
        <R x={17} y={8} w={news > 0.8 ? 14 : 0} h={2} c={INK} />
        <R x={17} y={12} w={news > 0.9 ? 14 : 0} h={2} c="#8f8570" />
        <R x={17} y={16} w={news > 0.95 ? 9 : 0} h={2} c="#8f8570" />
      </At>
      <StoryCat at={catOnPath(PATH, p)} back={back} proud={p > 0.96} />
    </>
  );
}

export const careerScene: SceneArt = {
  cols: COLS,
  rows: ROWS,
  focus: (p) => catOnPath(PATH, p).x + 10,
  draw: Career,
};
