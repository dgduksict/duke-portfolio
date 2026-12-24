"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CROUCH_1, POUNCE, PROUD, RUN_1, RUN_2, TUMBLE, YARN_BALL } from "@/components/cat/sprites";
import { At, type Box, Boxes, Sprite } from "@/components/story/props";
import { useI18n } from "@/hooks/use-i18n";
import { advance, jump, newRun, points, RUN, type RunState, THINGS, type ThingKind } from "@/lib/yarn-run";
import { useYarnStore } from "@/store/yarn-store";

const ROWS = 64;

const BUG: readonly Box[] = [
  [1, 0, 1, 1, "--cat-ink"],
  [7, 0, 1, 1, "--cat-ink"],
  [2, 1, 5, 1, "--cat-ink"],
  [1, 2, 7, 4, "--scene-bulb-red"],
  [4, 2, 1, 4, "--cat-ink"],
  [2, 3, 1, 1, "--cat-ink"],
  [6, 3, 1, 1, "--cat-ink"],
  [0, 4, 1, 1, "--cat-ink"],
  [8, 4, 1, 1, "--cat-ink"],
  [1, 6, 1, 1, "--cat-ink"],
  [4, 6, 1, 1, "--cat-ink"],
  [7, 6, 1, 1, "--cat-ink"],
];

const POT: readonly Box[] = [
  [4, 0, 1, 7, "--scene-leaf-dark"],
  [1, 1, 3, 2, "--scene-leaf"],
  [5, 2, 3, 2, "--scene-leaf-hi"],
  [2, 4, 2, 2, "--scene-leaf-hi"],
  [0, 7, 9, 2, "--scene-pot-dark"],
  [1, 9, 7, 4, "--scene-pot"],
];

function Thing({ kind }: { readonly kind: ThingKind }) {
  return kind === "yarn" ? <Sprite map={YARN_BALL} /> : <Boxes boxes={kind === "bug" ? BUG : POT} />;
}

const WALL: readonly Box[] = [
  [0, 0, RUN.cols, ROWS, "--scene-wall"],
  [0, 42, RUN.cols, 14, "--scene-wainscot"],
  [0, 40, RUN.cols, 2, "--scene-wood"],
  [0, RUN.floor, RUN.cols, 8, "--scene-wood"],
  [0, RUN.floor, RUN.cols, 1, "--scene-wood-hi"],
];

/** Panels and floorboards, slid along under the cat so the room seems to pass. */
const PANELS: readonly Box[] = Array.from({ length: 10 }, (_, i): Box => [i * 20, 43, 1, 13, "--scene-wall-shade"]);
const BOARDS: readonly Box[] = Array.from({ length: 10 }, (_, i): Box => [i * 20 + 8, RUN.floor + 3, 6, 1, "--scene-wood-dark"]);

type Phase = "ready" | "running" | "over";

/**
 * Yarn Run (rules in lib/yarn-run.ts). The whole game is one button: press, tap, Space or the up arrow starts it, then
 * jumps. It never starts by itself, so it is safe under reduced motion, and only its own key presses are taken.
 */
export function YarnRun() {
  const { dict } = useI18n();
  const [phase, setPhase] = useState<Phase>("ready");
  const [run, setRun] = useState<RunState>(() => newRun(1));
  const live = useRef(run);
  const endedAt = useRef(0);
  const best = useYarnStore((state) => state.best);
  const score = useYarnStore((state) => state.score);

  useEffect(() => {
    if (phase !== "running") return;
    let raf = 0;
    let last: number | null = null;
    let rest = 0;
    const frame = (now: number) => {
      const next = advance(live.current, rest + (last === null ? 0 : (now - last) / 1000));
      last = now;
      rest = next.rest;
      live.current = next.run;
      setRun(next.run);
      if (next.run.over) {
        endedAt.current = now;
        score(points(next.run));
        setPhase("over");
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, score]);

  const press = () => {
    if (phase === "running") {
      live.current = jump(live.current);
      return;
    }
    // The press that was meant as one last jump must not skip the score.
    if (phase === "over" && performance.now() - endedAt.current < 500) return;
    live.current = newRun(Math.floor(Math.random() * 1_000_000));
    setRun(live.current);
    setPhase("running");
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== " " && event.key !== "ArrowUp" && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) press();
  };

  const stride = Math.floor(run.distance / 7) % 2 === 0 ? RUN_1 : RUN_2;
  const cat = phase === "ready" ? CROUCH_1 : phase === "over" ? (run.yarn > 0 ? PROUD : TUMBLE) : run.up > 0 ? POUNCE : stride;
  const slide = Math.round(run.distance) % 20;
  const total = points(run);

  return (
    <div>
      <button
        type="button"
        className="yarn-run cat-art"
        aria-label={phase === "running" ? dict.game.jump : dict.game.start}
        onPointerDown={(event) => {
          if (event.button === 0) press();
        }}
        onKeyDown={onKeyDown}
        // Assistive tech clicks without a pointer or a key press.
        onClick={(event) => {
          if (event.detail === 0) press();
        }}
      >
        <span className="yarn-run-view">
          <svg viewBox={`0 0 ${RUN.cols} ${ROWS}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
            <Boxes boxes={WALL} />
            <At x={-slide} y={0}>
              <Boxes boxes={PANELS} />
              <Boxes boxes={BOARDS} />
            </At>
            {run.things.map((thing) => {
              const box = THINGS[thing.kind];
              return (
                <At key={thing.id} x={Math.round(thing.x)} y={RUN.floor - box.up - box.h}>
                  <Thing kind={thing.kind} />
                </At>
              );
            })}
            <At x={RUN.catX} y={RUN.floor - RUN.catH - Math.round(run.up)}>
              <Sprite map={cat} />
            </At>
          </svg>
        </span>
        <span className="yarn-run-bar">
          <span>{phase === "ready" ? dict.game.ready : phase === "over" ? dict.game.over : dict.game.score(total)}</span>
          <span className="text-ink-soft">{dict.game.best(best)}</span>
        </span>
      </button>
      <p role="status" className="mt-3 min-h-[1.5em]">
        {phase === "over" ? dict.game.result(total, run.yarn) : ""}
      </p>
    </div>
  );
}
