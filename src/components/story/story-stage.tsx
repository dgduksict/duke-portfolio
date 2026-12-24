"use client";

import type { CSSProperties, ReactNode } from "react";
import { YarnBall } from "@/components/story/yarn-ball";
import { useStory } from "@/components/story/use-story";
import { useI18n } from "@/hooks/use-i18n";
import { beatAt } from "@/lib/story";
import type { Beat } from "@/data/stories";
import type { Localized } from "@/types";

/** A scene's drawing: a pure picture of its progress. `focus` is the column the camera keeps in view on a phone. */
export interface SceneArt {
  readonly cols: number;
  readonly rows: number;
  readonly focus: (progress: number) => number;
  readonly draw: (props: SceneProps) => ReactNode;
}

export interface SceneProps {
  readonly progress: number;
  readonly back: boolean;
  /** Reads the visitor's language, for the few words painted into a scene. */
  readonly t: <T>(value: Localized<T>) => T;
}

export interface StoryStageProps {
  readonly id: string;
  readonly art: SceneArt;
  readonly beats: readonly Beat[];
  /** The hidden ball of yarn: where it sits, in cells. */
  readonly yarn?: { readonly x: number; readonly y: number };
  /** The frame shown when nothing moves. */
  readonly still?: number;
}

/**
 * One scroll story: a tall track with a stage pinned inside it. The scene is a wide SVG, one cell per pixel unit, slid
 * sideways under the stage in CSS so a narrow screen follows the cat (story.css). The scene and its caption are a
 * picture of words the page already says, so assistive tech skips both; the ball of yarn is a real button.
 */
export function StoryStage({ id, art, beats, yarn, still = 0.9 }: StoryStageProps) {
  const { t } = useI18n();
  const { trackRef, stageRef, progress, back } = useStory(still);
  const beat = beatAt(progress, beats.length);
  const current = beats[beat.index]!;
  const Draw = art.draw;
  const style = {
    "--beats": beats.length,
    "--cols": art.cols,
    "--rows": art.rows,
    "--focus": art.focus(progress),
  } as CSSProperties;

  return (
    <div ref={trackRef} className="story" data-story={id} data-print="hide" style={style}>
      <div ref={stageRef} className="story-stage">
        <div className="story-view">
          <div className="story-world cat-art">
            <svg
              className="story-art"
              viewBox={`0 0 ${art.cols} ${art.rows}`}
              shapeRendering="crispEdges"
              aria-hidden="true"
              focusable="false"
            >
              <Draw progress={progress} back={back} t={t} />
            </svg>
            {yarn ? <YarnBall id={id} x={yarn.x} y={yarn.y} /> : null}
          </div>
        </div>
        <div className="story-caption" aria-hidden="true">
          <span className="story-pips">
            {beats.map((item, index) => (
              <span key={item.id} className="story-pip" data-on={index <= beat.index ? "" : undefined} />
            ))}
          </span>
          <p className="story-title">{t(current.title)}</p>
          <p className="story-line">{t(current.line)}</p>
        </div>
      </div>
    </div>
  );
}
