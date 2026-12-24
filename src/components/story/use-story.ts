"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { snapFrame, trackProgress } from "@/lib/story";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** One passive scroll and resize listener for every story on the page, coalesced into one animation frame. */
const readers = new Set<() => void>();
let raf = 0;

function schedule() {
  if (raf !== 0) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    for (const read of readers) read();
  });
}

function follow(read: () => void): () => void {
  if (readers.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }
  readers.add(read);
  schedule();
  return () => {
    readers.delete(read);
    if (readers.size > 0) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    cancelAnimationFrame(raf);
    raf = 0;
  };
}

export interface Story {
  readonly trackRef: RefObject<HTMLDivElement | null>;
  readonly stageRef: RefObject<HTMLDivElement | null>;
  /** 0 to 1, in whole frames. */
  readonly progress: number;
  /** True while the visitor scrolls back up, so the cat turns round. */
  readonly back: boolean;
}

/**
 * The progress of a pinned scene, from the page's own scroll (which is never intercepted). `still` is the frame shown
 * on the server, before the first measure, and always under reduced motion, where the track does not pin either
 * (story.css). React hears only of whole frames, and a story out of view stays on its first or last one.
 */
export function useStory(still: number): Story {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ progress: still, back: false });

  useLayoutEffect(() => {
    const reduced = window.matchMedia(REDUCED);
    const read = () => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (track === null || stage === null) return;
      let next = still;
      if (!reduced.matches) {
        const box = track.getBoundingClientRect();
        next = snapFrame(
          trackProgress({
            top: box.top,
            height: box.height,
            stageHeight: stage.offsetHeight,
            stick: Number.parseFloat(getComputedStyle(stage).top) || 0,
            viewport: window.innerHeight,
          }),
        );
      }
      setState((was) => (was.progress === next ? was : { progress: next, back: next < was.progress }));
    };
    reduced.addEventListener("change", read);
    const unfollow = follow(read);
    return () => {
      reduced.removeEventListener("change", read);
      unfollow();
    };
  }, [still]);

  return { trackRef, stageRef, ...state };
}
