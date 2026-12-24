import type { SceneArt, SceneProps } from "@/components/story/story-stage";
import { At, type Box, Boxes, COLS, R, Room, ROWS, StoryCat } from "@/components/story/props";
import { seeded } from "@/lib/pixel-sky";
import { catOnPath, cell, ramp, type Stop, toss } from "@/lib/story";

/* Sonsy tickets: see the poster, go to the counter, pay, and the QR ticket opens the show. */

const PATH: readonly Stop[] = [
  { at: 0, x: 32, y: 56 },
  { at: 0.2, x: 32, y: 56 },
  { at: 0.28, x: 46, y: 56 },
  { at: 0.34, x: 66, y: 36, lift: 10 },
  { at: 0.64, x: 66, y: 36 },
  { at: 0.7, x: 98, y: 56, lift: 10 },
  { at: 0.82, x: 116, y: 56 },
  { at: 0.88, x: 164, y: 44, lift: 12 },
];

const SET: readonly Box[] = [
  // the poster
  [6, 18, 24, 34, "--scene-wood-deep"],
  [7, 19, 22, 32, "--scene-book"],
  [15, 24, 2, 14, "--cat-glow"],
  [23, 22, 2, 14, "--cat-glow"],
  [15, 22, 10, 3, "--cat-glow"],
  [11, 36, 6, 4, "--cat-glow"],
  [19, 34, 6, 4, "--cat-glow"],
  [10, 44, 16, 1, "--cat-white"],
  [10, 47, 11, 1, "--cat-white"],
  // the ticket counter under its awning
  [61, 24, 2, 28, "--scene-wood-deep"],
  [93, 24, 2, 28, "--scene-wood-deep"],
  ...Array.from({ length: 6 }, (_, i): Box => [60 + i * 6, 16, 6, 8, i % 2 ? "--cat-white" : "--scene-bulb-red"]),
  [59, 14, 38, 2, "--scene-wood-deep"],
  [59, 52, 38, 3, "--scene-wood-hi"],
  [60, 55, 36, 17, "--scene-wood-dark"],
  [64, 59, 28, 9, "--scene-wood"],
  // the card terminal on it
  [87, 40, 8, 12, "--cat-metal-shade"],
  [89, 47, 4, 1, "--cat-ink"],
  [89, 49, 4, 1, "--cat-ink"],
  // the ticket printer on the wall
  [112, 8, 26, 4, "--cat-metal-shade"],
  [114, 11, 22, 1, "--cat-ink"],
  // the stage
  [146, 60, 54, 12, "--scene-wood-deep"],
  [146, 60, 54, 2, "--scene-wood-hi"],
  [146, 8, 54, 4, "--scene-wood-deep"],
  [146, 12, 3, 48, "--scene-pot-dark"],
];

/** A code that looks like one: three finder squares and seeded cells. It scans to nothing. */
const QR: readonly Box[] = (() => {
  const random = seeded(976);
  const boxes: Box[] = [];
  for (let y = 0; y < 15; y += 1) {
    for (let x = 0; x < 15; x += 1) {
      const finder = (x < 6 && y < 6) || (x > 8 && y < 6) || (x < 6 && y > 8);
      if (!finder && random() < 0.5) boxes.push([x, y, 1, 1, "--cat-ink"]);
    }
  }
  for (const [x, y] of [[0, 0], [10, 0], [0, 10]] as const) {
    boxes.push([x, y, 5, 5, "--cat-ink"], [x + 1, y + 1, 3, 3, "--cat-white"], [x + 2, y + 2, 1, 1, "--cat-ink"]);
  }
  return boxes;
})();

const TICKET_H = 34;

function Tickets({ progress: p, back }: SceneProps) {
  const cat = catOnPath(PATH, p);
  const coin = ramp(p, 0.5, 0.6);
  const coinAt = toss({ x: 82, y: 44 }, { x: 89, y: 38 }, 18, coin);
  const out = cell(0, TICKET_H, ramp(p, 0.68, 0.8));
  const show = ramp(p, 0.84, 1);
  // On stage he bobs to the beat, two cells at a time.
  const bob = p > 0.9 && Math.floor(p * 60) % 2 === 0 ? 2 : 0;
  return (
    <>
      <Room />
      <Boxes boxes={SET} />
      {/* A few notes drift off the poster. */}
      {[0, 1, 2].map((i) => {
        const rise = ramp(p, 0.02 + i * 0.05, 0.16 + i * 0.05);
        return rise > 0 && rise < 1 ? (
          <At key={i} x={31 + i * 6 + (Math.floor(rise * 6) % 2)} y={cell(34, 4, rise)}>
            <R x={2} y={0} w={1} h={6} c="--ink" />
            <R x={2} y={0} w={3} h={1} c="--ink" />
            <R x={0} y={5} w={3} h={2} c="--ink" />
          </At>
        ) : null;
      })}
      <R x={88} y={41} w={6} h={4} c={coin >= 1 ? "--scene-bulb-green" : "--cat-screen"} />
      {/* The ticket rolls out, code first: a window onto the ticket's lower end that grows. */}
      {out > 0 ? (
        <svg x={115} y={12} width={21} height={out} viewBox={`0 ${TICKET_H - out} 21 ${out}`}>
          <R x={0} y={0} w={21} h={TICKET_H} c="--cat-white" />
          <R x={0} y={9} w={21} h={1} c="--cat-metal" />
          <R x={3} y={3} w={15} h={3} c="--scene-pot" />
          <At x={3} y={15}>
            <Boxes boxes={QR} />
          </At>
        </svg>
      ) : null}
      {/* The show: lamps on, an equaliser that follows the scroll. */}
      <R x={149} y={12} w={51} h={48} c={show > 0 ? "--cat-screen" : "--cat-ink"} />
      {Array.from({ length: 8 }, (_, i) => {
        const h = show > 0 ? 6 + Math.round((Math.sin(p * 90 + i * 1.7) + 1) * 15 * Math.min(1, show * 3)) : 2;
        return <R key={i} x={152 + i * 6} y={60 - h} w={4} h={h} c={i % 2 ? "--cat-heart" : "--cat-amber"} />;
      })}
      {[158, 174, 190].map((x, i) => (
        <R key={x} x={x} y={12} w={5} h={3} c={show > i * 0.15 ? "--cat-glow" : "--cat-rim"} />
      ))}
      {coin > 0 && coin < 1 ? (
        <At x={coinAt.x} y={coinAt.y}>
          <R x={1} y={0} w={3} h={5} c="--cat-amber" />
          <R x={0} y={1} w={5} h={3} c="--cat-amber" />
          <R x={2} y={1} w={1} h={3} c="--cat-glow" />
        </At>
      ) : null}
      <StoryCat at={{ ...cat, y: cat.y - bob }} back={back} proud={p > 0.88} />
    </>
  );
}

export const ticketsScene: SceneArt = {
  cols: COLS,
  rows: ROWS,
  focus: (p) => catOnPath(PATH, p).x + 10,
  draw: Tickets,
};
