"use client";

import type { CSSProperties } from "react";
import { PixelSprite } from "@/components/cat/pixel-sprite";
import { HEART, YARN_BALL } from "@/components/cat/sprites";
import { useI18n } from "@/hooks/use-i18n";
import { useYarnStore, YARN_IDS, type YarnId } from "@/store/yarn-store";

/** A ball of yarn tucked into a scene: click it and it is found for good (a heart stays in its place). */
export function YarnBall({ id, x, y }: { readonly id: string; readonly x: number; readonly y: number }) {
  const { dict } = useI18n();
  const count = useYarnStore((state) => state.found.length);
  const found = useYarnStore((state) => state.found.includes(id as YarnId));
  const find = useYarnStore((state) => state.find);

  return (
    <button
      type="button"
      className="story-yarn"
      data-found={found ? "" : undefined}
      style={{ "--x": x, "--y": y } as CSSProperties}
      aria-label={found ? dict.yarn.found(count, YARN_IDS.length) : dict.yarn.find}
      aria-disabled={found}
      onClick={() => find(id)}
    >
      <svg viewBox="0 0 7 7" aria-hidden="true" focusable="false">
        <PixelSprite map={found ? HEART : YARN_BALL} scale={1} x={found ? 1 : 0} y={found ? 1 : 0} />
      </svg>
      {found ? (
        <span className="story-yarn-count" aria-hidden="true">
          {count}/{YARN_IDS.length}
        </span>
      ) : null}
    </button>
  );
}
