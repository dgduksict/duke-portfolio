import { memo, type ReactNode } from "react";
import { PixelSprite } from "@/components/cat/pixel-sprite";
import { POUNCE, PROUD, RUN_1, RUN_2, YARN_SIT, type Sprite as SpriteMap } from "@/components/cat/sprites";
import type { CatAt } from "@/lib/story";

/*
 * What every scroll story is built from: flat rects in whole cells, painted with the room's `--scene-*` colours (so a
 * scene is the warm day room or the navy night one, like the hero) or the cat's own `--cat-*`. Nothing here moves by
 * itself: a scene places each piece from its progress.
 */

/** The floor line of the indoor scenes, and how big they are. */
export const FLOOR = 72;
export const ROWS = 80;
export const COLS = 200;
/** The cat's box; he stands on `y + CAT_H`. */
export const CAT_W = 20;
export const CAT_H = 16;

export type Box = readonly [x: number, y: number, w: number, h: number, colour: string];

const paint = (colour: string) => (colour.startsWith("--") ? `var(${colour})` : colour);

/** Static rects, drawn once. */
export const Boxes = memo(function Boxes({ boxes }: { readonly boxes: readonly Box[] }) {
  return boxes.map(([x, y, w, h, colour], i) => (
    <rect key={i} x={x} y={y} width={w} height={h} fill={paint(colour)} />
  ));
});

interface RectProps {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly c: string;
}

/** One rect that changes from frame to frame; nothing at all while it is empty. */
export function R({ x, y, w, h, c }: RectProps) {
  return w > 0 && h > 0 ? <rect x={x} y={y} width={w} height={h} fill={paint(c)} /> : null;
}

/** Moves a drawing to a whole cell. */
export function At({ x, y, children }: { readonly x: number; readonly y: number; readonly children: ReactNode }) {
  return <g transform={`translate(${x} ${y})`}>{children}</g>;
}

const Art = memo(PixelSprite);

export function Sprite({ map }: { readonly map: SpriteMap }) {
  return <Art map={map} scale={1} />;
}

/** A few painted words. Ten cells of the body face are ten pixels of it, so each font pixel is one cell. */
export function Sign({ x, y, c, children }: { readonly x: number; readonly y: number; readonly c: string; readonly children: string }) {
  return (
    <text x={x} y={y} className="story-sign" fill={paint(c)}>
      {children}
    </text>
  );
}

/** The cat, posed by his path. He faces the way he is going, which turns round when the page scrolls back up. */
export function StoryCat({ at, back, proud = false }: { readonly at: CatAt; readonly back: boolean; readonly proud?: boolean }) {
  const left = at.pose !== "sit" && (at.dir === -1) !== back;
  const stride = Math.floor(at.x / 5) % 2 === 0 ? RUN_1 : RUN_2;
  const map = at.pose === "jump" ? POUNCE : at.pose === "run" ? stride : proud ? PROUD : YARN_SIT;
  return (
    <g
      data-cat={at.pose}
      transform={left ? `translate(${at.x + CAT_W} ${at.y}) scale(-1 1)` : `translate(${at.x} ${at.y})`}
    >
      <Sprite map={map} />
    </g>
  );
}

const INK = "--scene-wood-deep";

/** A newspaper page, 10 x 12: a headline, a picture and a few lines. */
export const PAGE: readonly Box[] = [
  [0, 0, 10, 12, INK],
  [1, 1, 8, 10, "--cat-white"],
  [2, 2, 6, 1, INK],
  [2, 4, 3, 3, "--scene-book"],
  [6, 4, 2, 1, "--cat-metal-shade"],
  [6, 6, 2, 1, "--cat-metal-shade"],
  [2, 8, 6, 1, "--cat-metal-shade"],
];

/** The same page folded, 8 x 5: what he carries and what gets sorted. */
export const FOLDED: readonly Box[] = [
  [0, 0, 8, 5, INK],
  [1, 1, 6, 3, "--cat-white"],
  [2, 2, 4, 1, "--scene-book"],
];

/** A sealed envelope, 12 x 8. */
export const ENVELOPE: readonly Box[] = [
  [0, 0, 12, 8, INK],
  [1, 1, 10, 6, "--cat-white"],
  [2, 2, 1, 1, INK],
  [3, 3, 1, 1, INK],
  [4, 4, 1, 1, INK],
  [7, 4, 1, 1, INK],
  [8, 3, 1, 1, INK],
  [9, 2, 1, 1, INK],
  [5, 4, 2, 2, "--scene-bulb-red"],
];

const ROOM: readonly Box[] = [
  [0, 0, COLS, ROWS, "--scene-wall"],
  [0, 60, COLS, 10, "--scene-wainscot"],
  ...Array.from({ length: COLS / 10 }, (_, i): Box => [i * 10, 61, 1, 9, "--scene-wall-shade"]),
  [0, 58, COLS, 2, "--scene-wood"],
  [0, 58, COLS, 1, "--scene-wood-hi"],
  [0, 70, COLS, 2, "--scene-wood-dark"],
  [0, FLOOR, COLS, 8, "--scene-wood"],
  [0, FLOOR, COLS, 1, "--scene-wood-hi"],
  [0, 76, COLS, 1, "--scene-wood-dark"],
  ...Array.from({ length: COLS / 20 }, (_, i): Box => [6 + i * 20, 73, 1, 3, "--scene-wood-dark"]),
  ...Array.from({ length: COLS / 20 }, (_, i): Box => [16 + i * 20, 77, 1, 3, "--scene-wood-dark"]),
];

/** The indoor set: wall, chair rail, panelling and floorboards. */
export function Room() {
  return <Boxes boxes={ROOM} />;
}
